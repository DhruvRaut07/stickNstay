import type { Metadata } from "next";
import { card, ErrorNote, FlashMessage, PageHeader } from "@/components/admin/ui";
import { DEFAULT_DAILY_LIMIT, MAX_DAILY_LIMIT, parsePrices } from "@/lib/rules";
import { SIZE_PRESETS } from "@/lib/sizes";
import { PHONE } from "@/lib/site";
import { requireAdmin, supabaseAdmin } from "@/lib/supabase";
import { saveSettings } from "./actions";

export const metadata: Metadata = { title: "Settings: StickNstay admin", robots: { index: false } };

type Field = { key: string; label: string; hint: string; fallback?: number; max: number };

const LIMIT: Field = {
  key: "daily_limit",
  label: "Daily limit (magnets per student)",
  hint: "How many magnets one BSP number can order in a day (IST). Students past it are shown the WhatsApp number below.",
  fallback: DEFAULT_DAILY_LIMIT,
  max: MAX_DAILY_LIMIT,
};

const PRICES: readonly Field[] = [
  { key: "price_basic", label: "Basic, ready-made 10 × 7 cm (₹)", hint: "Each ready-made magnet from the shop.", max: 9999 },
  { key: "price_custom", label: "Personalization 10 × 7 cm (₹)", hint: "The base size.", max: 9999 },
  { key: "price_custom_6x8.5", label: "Personalization 6 × 8.5 cm (₹)", hint: "Until you save, it is priced by area from 10 × 7 cm.", max: 9999 },
  { key: "price_custom_18x4.5", label: "Personalization 18 × 4.5 cm (₹)", hint: "Until you save, it is priced by area from 10 × 7 cm.", max: 9999 },
  { key: "price_custom_film-strip", label: "Personalization film-strip magnet (₹)", hint: "Until you save, it is priced by area from 10 × 7 cm.", max: 9999 },
];

const input = "mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2 text-lg font-semibold focus:border-fg";

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  await requireAdmin();
  const { msg } = await searchParams;
  const { data, error } = await supabaseAdmin().from("settings").select("key, value").returns<{ key: string; value: number }[]>();
  if (error) console.error("Admin settings load failed", error);
  const live = new Map((data ?? []).map((r) => [r.key, r.value]));
  // A size with no row of its own is priced by area from 10 x 7 cm; show that number so the form can be saved as is.
  const scaled = parsePrices(data ?? []).sizes;
  const valueOf = (f: Field): number | undefined => {
    const own = live.get(f.key);
    if (own !== undefined) return own;
    const size = SIZE_PRESETS.find((p) => `price_custom_${p.key}` === f.key);
    return size ? scaled[size.key] : f.fallback;
  };

  const renderField = (f: Field) => {
    const value = valueOf(f);
    return (
      <label key={f.key} className={`${card} block p-5`}>
        <span className="text-sm font-medium text-muted">{f.label}</span>
        <input
          name={f.key}
          type="number"
          inputMode="numeric"
          min={1}
          max={f.max}
          step={1}
          required
          defaultValue={value}
          className={input}
        />
        <span className="mt-2 block text-xs text-muted">{f.hint}</span>
      </label>
    );
  };

  return (
    <>
      <PageHeader title="Settings" description="Change these any time. The site updates on the next page load." />

      <FlashMessage message={msg} />
      {error && <ErrorNote>Couldn&apos;t load the current settings. Check the Vercel logs.</ErrorNote>}

      <form action={saveSettings} className="space-y-8">
        <section aria-labelledby="limit-heading">
          <h2 id="limit-heading" className="mb-3 text-lg font-bold">
            Daily limit
          </h2>
          <div className="max-w-md">{renderField(LIMIT)}</div>
        </section>

        <section aria-labelledby="prices-heading">
          <h2 id="prices-heading" className="mb-3 text-lg font-bold">
            Prices
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{PRICES.map(renderField)}</div>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button className="btn press px-8">Save settings</button>
          <p className="text-sm text-muted">Saves everything above together.</p>
        </div>
      </form>

      <section aria-labelledby="contact-heading" className={`${card} max-w-xl p-5`}>
        <h2 id="contact-heading" className="text-lg font-bold">
          Contact shown at the limit
        </h2>
        <p className="mt-1 text-sm text-muted">
          Students who reach the daily limit are told to call or WhatsApp <strong className="text-fg">{PHONE.display}</strong>. To
          change the number, edit <code>CONTACT.whatsapp</code> in <code>lib/site.ts</code>.
        </p>
      </section>
    </>
  );
}
