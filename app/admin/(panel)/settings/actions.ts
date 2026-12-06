"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminRedirect, firstIssue, settingsSchema } from "@/lib/admin-schemas";
import { requireAdmin, supabaseAdmin } from "@/lib/supabase";

const back = (message: string) => redirect(adminRedirect("/admin/settings", message));

/** Saves the daily limit and every price. The whole site reads these on the next page load. */
export async function saveSettings(formData: FormData) {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return back(firstIssue(parsed.error));

  const rows = Object.entries(parsed.data).map(([key, value]) => ({ key, value }));
  const { error } = await supabaseAdmin().from("settings").upsert(rows, { onConflict: "key" });
  if (error) {
    console.error("saveSettings failed", error);
    return back("Couldn't save the settings. Please try again.");
  }
  // Prices and the limit appear on almost every page, and the layout feeds the limit to the cart.
  revalidatePath("/", "layout");
  return back("Saved. The site now uses these values.");
}
