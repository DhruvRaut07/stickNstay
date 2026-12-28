import { after, NextResponse, type NextRequest } from "next/server";
import { sendOrderMails } from "@/lib/mail";
import { getCollegeEmail } from "@/lib/students";
import { rateLimit } from "@/lib/rate-limit";
import { MAX_IMAGE_BYTES, detectImageType, orderSchema } from "@/lib/rules";
import { getDailyLimit } from "@/lib/settings";
import { PHONE } from "@/lib/site";
import { dimensions, sizeLabel } from "@/lib/sizes";
import { getStudent } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase";

const TEN_MINUTES = 10 * 60_000;
const ONE_HOUR = 60 * 60_000;
const MIME = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
const FIELDS = ["name", "mobile", "email", "variant", "size", "qty", "note"] as const;

const fail = (status: number, error: string, field?: string, contact = false) =>
  NextResponse.json({ error, field, contact }, { status });

export async function POST(req: NextRequest) {
  // CSRF: only accept same-origin form posts.
  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) return fail(403, "Forbidden.");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`ip:${ip}`, 10, TEN_MINUTES)) {
    return fail(429, "Too many attempts. Please wait a few minutes and try again.");
  }
  const student = await getStudent();
  if (!student) return fail(401, "Please log in to place an order.");
  if (Number(req.headers.get("content-length") ?? 0) > MAX_IMAGE_BYTES + 100_000) {
    return fail(413, "Image is too large. Maximum size is 10 MB.");
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail(400, "Invalid form submission.");
  }

  // The BSP comes from the signed login session, never from the form.
  const raw = {
    ...Object.fromEntries(FIELDS.map((k) => [k, typeof form.get(k) === "string" ? form.get(k) : undefined])),
    bsp: student.bsp,
  };
  const parsed = orderSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(400, issue.message, String(issue.path[0] ?? ""));
  }
  const order = parsed.data;

  if (!rateLimit(`bsp:${order.bsp}`, 15, ONE_HOUR)) {
    return fail(429, "Too many attempts for this BSP number. Please try again later.");
  }

  const db = supabaseAdmin();

  // Verify the student BEFORE accepting any upload, so strangers can't fill storage.
  const { data: known, error: lookupError } = await db
    .from("bsp_allowlist")
    .select("bsp")
    .eq("bsp", order.bsp)
    .eq("active", true)
    .maybeSingle();
  if (lookupError) {
    console.error("Allowlist lookup failed", lookupError);
    return fail(500, "Something went wrong. Please try again.");
  }
  if (!known) {
    return fail(403, "We couldn't find that BSP number. Check it, or contact us.", "bsp");
  }

  let imagePath: string | null = null;
  if (order.variant === "custom") {
    const file = form.get("image");
    if (!(file instanceof File) || file.size === 0) {
      return fail(400, "Please upload your photo for a Personalization magnet.", "image");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return fail(413, "Image is too large. Maximum size is 10 MB.", "image");
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = detectImageType(bytes);
    if (!type) return fail(400, "Please use a JPG, PNG or WEBP image.", "image");

    imagePath = `${crypto.randomUUID()}.${type}`;
    const { error: uploadError } = await db.storage
      .from("uploads")
      .upload(imagePath, bytes, { contentType: MIME[type] });
    if (uploadError) {
      console.error("Image upload failed", uploadError);
      return fail(500, "Couldn't upload your image. Please try again.");
    }
  }

  const args = {
    p_bsp: order.bsp,
    p_name: order.name,
    p_mobile: order.mobile,
    p_email: order.email ?? null,
    p_variant: order.variant,
    p_qty: order.qty,
    p_note: order.note ?? null,
    p_image_path: imagePath,
  };
  // Personalization carries a size in cm. The database charges the price for that size (supabase/sizes-cm.sql).
  const isPersonal = order.variant === "custom";
  const { w, h } = dimensions(order.size);
  const label = sizeLabel(order.size);
  let { data, error } = await db.rpc("place_order", {
    ...args,
    p_size: isPersonal ? order.size : null,
    p_size_label: isPersonal ? label : null,
    p_width: isPersonal ? w : null,
    p_height: isPersonal ? h : null,
  });

  // The database has not been updated yet. Ready-made orders still work with the original function;
  // a Personalization order must not be charged the wrong price, so it is refused.
  if (error && (error.code === "PGRST202" || /could not find the function/i.test(error.message))) {
    if (isPersonal) {
      console.error("Personalization sizes need supabase/sizes-cm.sql to be run in Supabase.");
      if (imagePath) await db.storage.from("uploads").remove([imagePath]);
      return fail(503, `Personalization orders are being updated. Please call or WhatsApp us on ${PHONE.display}.`, "size", true);
    }
    ({ data, error } = await db.rpc("place_order", args));
  }
  const result = data?.[0];

  if (error || !result || result.o_error) {
    if (imagePath) await db.storage.from("uploads").remove([imagePath]);
    if (result?.o_error === "BSP_NOT_FOUND") {
      return fail(403, "We couldn't find that BSP number. Check it, or contact us.", "bsp");
    }
    if (result?.o_error === "LIMIT_REACHED") {
      const left = result.o_remaining ?? 0;
      const limit = await getDailyLimit().catch(() => null);
      const cap = limit ? `Daily limit is ${limit} magnets per student.` : "You've hit the daily limit.";
      return fail(
        429,
        left > 0
          ? `${cap} You can order ${left} more today. For more, call or WhatsApp ${PHONE.display}.`
          : `You've reached today's limit${limit ? ` of ${limit} magnets` : ""}. To order more, call or WhatsApp us on ${PHONE.display}.`,
        "qty",
        true,
      );
    }
    // A very large order can trip an old database size limit (supabase/limits.sql lifts it). Send them to us instead of a vague error.
    if (error?.code === "23514") {
      console.error("place_order hit a check constraint. Run supabase/limits.sql.", error);
      return fail(503, `That's a big order, so we'll arrange it personally. Please call or WhatsApp us on ${PHONE.display}.`, "qty", true);
    }
    if (result?.o_error === "BAD_SIZE") return fail(400, "That size isn't available. Please pick one from the list.", "size");
    console.error("place_order failed", error ?? result);
    return fail(500, "Something went wrong. Please try again.");
  }

  after(async () =>
    sendOrderMails({
      code: result.o_code,
      name: order.name,
      bsp: order.bsp,
      mobile: order.mobile,
      // Every buyer gets the confirmation: the form email if they gave one, else their college email.
      email: order.email ?? (await getCollegeEmail(order.bsp)),
      variant: order.variant,
      size: isPersonal ? label : undefined,
      qty: order.qty,
      total: result.o_total,
      note: order.note,
    }),
  );

  return NextResponse.json({ code: result.o_code, total: result.o_total }, { status: 201 });
}
