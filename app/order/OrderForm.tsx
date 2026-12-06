"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { StickerMaker } from "@/components/StickerMaker";
import { logout } from "@/app/login/actions";
import { OrderPlaced } from "@/components/OrderPlaced";
import { LimitNotice } from "@/components/LimitNotice";
import { useDailyLimit } from "@/components/DailyLimitProvider";
import { QuantityInput } from "@/components/QuantityInput";
import { MAX_IMAGE_BYTES, type Prices } from "@/lib/rules";
import { DEMO_ORDERS } from "@/lib/site";
import { DEFAULT_SIZE, dimensions, isSquare, SIZE_PRESETS, sizeLabel, type Orientation, type SizeKey, type Unit } from "@/lib/sizes";

type FieldError = { message: string; field?: string; contact?: boolean };

/** Looks like a real code (SNS-XXXXXXXX). Demo only: it is not saved anywhere. */
function makeDemoCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return `SNS-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

const input =
  "w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-base placeholder:text-muted transition focus:border-fg";

/** Personalization only: your photo, at a size you choose. Ready-made designs are bought through the shop and cart. */
export function OrderForm({
  student,
  prices,
}: {
  student: { name: string; bsp: string };
  prices: Prices;
}) {
  const router = useRouter();
  const limit = useDailyLimit();
  const [qty, setQty] = useState(1);
  const [image, setImage] = useState<File | null>(null);
  const [size, setSize] = useState<SizeKey>(DEFAULT_SIZE);
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [unit, setUnit] = useState<Unit>("in");
  const [error, setError] = useState<FieldError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [demoCode, setDemoCode] = useState<string | null>(null);

  const square = isSquare(size);
  const { w, h } = dimensions(size, square ? "portrait" : orientation);
  const unitPrice = prices.sizes[size];
  const total = unitPrice * qty;
  const errorFor = (field: string) => (error?.field === field ? error.message : null);

  function showDemoSuccess() {
    setDemoCode(makeDemoCode());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = new FormData(event.currentTarget);

    if (!image) {
      setError({ message: "Please add your photo.", field: "image" });
      return;
    }
    if (image.size > MAX_IMAGE_BYTES) {
      setError({ message: "Image is too large. Maximum size is 10 MB.", field: "image" });
      return;
    }
    form.set("variant", "custom");
    form.set("size", size);
    form.set("orientation", square ? "portrait" : orientation);
    form.set("image", image);

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", body: form });
      if (res.status === 401) {
        router.push("/login?next=/order");
        return;
      }
      if (DEMO_ORDERS && res.status >= 500) {
        showDemoSuccess();
        return;
      }
      const body = await res.json();
      if (!res.ok) {
        setError({ message: body.error ?? "Something went wrong.", field: body.field, contact: Boolean(body.contact) });
        return;
      }
      router.push(`/thank-you/${body.code}`);
    } catch {
      if (DEMO_ORDERS) {
        showDemoSuccess();
        return;
      }
      setError({ message: "Network problem. Check your connection and try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (demoCode) return <OrderPlaced code={demoCode} variant="custom" qty={qty} total={total} size={sizeLabel(w, h)} />;

  return (
    <>
      {/* Its own form: a button inside the order form would submit the order instead. */}
      <form
        action={logout}
        className="mt-8 flex items-center justify-between gap-3 rounded-2xl bg-accent/40 p-4 text-sm"
      >
        <p>
          Signed in as <strong>{student.name}</strong> · {student.bsp}
        </p>
        <button className="min-h-11 font-semibold text-link hover:underline">Log out</button>
      </form>

    <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
      {/* 1. Size, with price. Advanced settings hold orientation and units. */}
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Choose a size</legend>
        <p className="mb-3 text-sm text-muted">The price depends on the size. Your photo fills the whole magnet.</p>
        <div className="grid grid-cols-2 gap-3">
          {SIZE_PRESETS.map((p) => {
            const d = dimensions(p.key, p.short === p.long ? "portrait" : orientation);
            const on = p.key === size;
            return (
              <label
                key={p.key}
                className={`press cursor-pointer rounded-2xl border-2 p-4 transition has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-fg ${
                  on ? "border-fg bg-accent" : "border-line bg-surface"
                }`}
              >
                <input type="radio" name="size-choice" value={p.key} checked={on} onChange={() => setSize(p.key)} className="sr-only" />
                <span className="block font-semibold">{sizeLabel(d.w, d.h, unit)}</span>
                <span className="text-sm text-muted">₹{prices.sizes[p.key]} each</span>
              </label>
            );
          })}
        </div>
        {errorFor("size") && (
          <p role="alert" className="mt-2 text-sm font-medium text-link">
            {errorFor("size")}
          </p>
        )}

        <details open className="mt-4 rounded-2xl border border-line bg-surface p-4">
          <summary className="min-h-11 cursor-pointer text-sm font-semibold">Advanced settings</summary>
          <div className="mt-3 space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium">Orientation</p>
              <div className="flex gap-2" role="group" aria-label="Orientation">
                {(["portrait", "landscape"] as const).map((o) => (
                  <button
                    key={o}
                    type="button"
                    disabled={square}
                    aria-pressed={!square && orientation === o}
                    onClick={() => setOrientation(o)}
                    className={`min-h-11 flex-1 rounded-full border-2 px-4 font-semibold capitalize transition disabled:opacity-40 ${
                      !square && orientation === o ? "border-fg bg-accent" : "border-line bg-surface"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {square && <p className="mt-1.5 text-sm text-muted">Square magnets have no orientation.</p>}
            </div>
            <div>
              <p className="mb-2 text-sm font-medium">Show sizes in</p>
              <div className="flex gap-2" role="group" aria-label="Units">
                {([["in", "Inches"], ["cm", "Centimetres"]] as const).map(([u, label]) => (
                  <button
                    key={u}
                    type="button"
                    aria-pressed={unit === u}
                    onClick={() => setUnit(u)}
                    className={`min-h-11 flex-1 rounded-full border-2 px-4 font-semibold transition ${
                      unit === u ? "border-fg bg-accent" : "border-line bg-surface"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-sm text-muted">
              You chose {sizeLabel(w, h, "in")} ({sizeLabel(w, h, "cm")}).
            </p>
          </div>
        </details>
      </fieldset>

      {/* 2. Photo, previewed at the chosen size */}
      <StickerMaker error={errorFor("image")} onFile={setImage} widthIn={w} heightIn={h} />

      <Field label="Full name" error={errorFor("name")}>
        <input
          name="name"
          autoComplete="name"
          required
          maxLength={80}
          defaultValue={student.name}
          className={input}
        />
      </Field>
      <Field label="Mobile number" error={errorFor("mobile")}>
        <input
          name="mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="10-digit number"
          required
          className={input}
        />
      </Field>
      <Field label="Email (optional)" error={errorFor("email")} hint="For an order confirmation.">
        <input name="email" type="email" autoComplete="email" className={input} />
      </Field>

      <div>
        <label htmlFor="qty" className="mb-2 block text-sm font-medium">
          Quantity (up to {limit} per day)
        </label>
        <QuantityInput id="qty" name="qty" label="quantity" value={qty} max={limit} onChange={setQty} />
        {errorFor("qty") && (
          <p role="alert" className="mt-1.5 text-sm font-medium text-link">
            {errorFor("qty")}
          </p>
        )}
      </div>

      <Field label="Note (optional)" error={errorFor("note")}>
        <textarea name="note" rows={2} maxLength={200} className={input} />
      </Field>

      <div aria-live="polite">
        {error && !error.field && (
          <p role="alert" className="rounded-2xl bg-magnet/10 p-4 text-sm font-medium text-link">
            {error.message}
          </p>
        )}
        {error?.contact && <LimitNotice limit={limit} bsp={student.bsp} className="mt-3" />}
      </div>

      <div className="flex items-center justify-between border-t border-line pt-6">
        <div>
          <p className="text-sm text-muted">
            {sizeLabel(w, h)} · ₹{unitPrice} × {qty} · cash on delivery
          </p>
          <p className="text-3xl font-bold tracking-tight">₹{total}</p>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn press px-8 disabled:opacity-50"
        >
          {isSubmitting ? "Placing order…" : "Place order"}
        </button>
      </div>
    </form>
    </>
  );
}

type FieldProps = { label: string; hint?: string; error: string | null; children: ReactNode };

function Field({ label, hint, error, children }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium">{label}</span>
      {children}
      {hint && !error && <span className="mt-1.5 block text-sm text-muted">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1.5 block text-sm font-medium text-link">
          {error}
        </span>
      )}
    </label>
  );
}
