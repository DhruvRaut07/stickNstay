import { z } from "zod";
import { DEFAULT_SIZE, fallbackSizePrice, SIZE_KEYS, SIZE_PRESETS, type Orientation, type SizeKey } from "./sizes";

/**
 * basic: ready-made magnet. custom: the Personalization price at the default 5x7 size (kept under its old name
 * so existing settings keep working). sizes: Personalization price for every size, 5x7 included.
 */
export type Prices = { basic: number; custom: number; sizes: Record<SizeKey, number> };

const sizesFor = (custom: number): Record<SizeKey, number> =>
  Object.fromEntries(SIZE_PRESETS.map((s) => [s.key, fallbackSizePrice(custom, s.key)])) as Record<SizeKey, number>;

// Fallback only. The database `settings` table is the source of truth (see lib/settings.ts).
export const DEFAULT_PRICES: Prices = { basic: 30, custom: 40, sizes: sizesFor(40) };

const MAX_PRICE = 9999;
const validPrice = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= MAX_PRICE;

/**
 * Prices from `settings` rows. A missing or invalid row keeps its default instead of showing a wrong price.
 * Settings keys: price_basic, price_custom (the 5x7 Personalization price), price_custom_5x8, price_custom_5x10,
 * price_custom_10x10. A size with no row of its own is priced by area from the 5x7 price.
 */
export function parsePrices(rows: readonly { key: string; value: unknown }[] | null | undefined): Prices {
  const find = (key: string) => rows?.find((r) => r.key === key)?.value;
  const basic = find("price_basic");
  const custom = find("price_custom");
  const customPrice = validPrice(custom) ? custom : DEFAULT_PRICES.custom;
  const sizes = Object.fromEntries(
    SIZE_PRESETS.map((s) => {
      if (s.key === DEFAULT_SIZE) return [s.key, customPrice];
      const own = find(`price_custom_${s.key}`);
      return [s.key, validPrice(own) ? own : fallbackSizePrice(customPrice, s.key)];
    }),
  ) as Record<SizeKey, number>;
  return { basic: validPrice(basic) ? basic : DEFAULT_PRICES.basic, custom: customPrice, sizes };
}
/** Per-student daily limit when the database has none. The live value is the `daily_limit` setting (editable in Admin > Settings). */
export const DEFAULT_DAILY_LIMIT = 210;
/** Hard ceiling for the setting and for any single order or cart line. The database constraints match it (supabase/limits.sql). */
export const MAX_DAILY_LIMIT = 1000;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
/** The daily limit from settings rows. A missing or out-of-range value keeps the default instead of blocking orders. */
export function parseDailyLimit(rows: readonly { key: string; value: unknown }[] | null | undefined): number {
  const v = rows?.find((r) => r.key === "daily_limit")?.value;
  return Number.isInteger(v) && (v as number) >= 1 && (v as number) <= MAX_DAILY_LIMIT ? (v as number) : DEFAULT_DAILY_LIMIT;
}

export const VARIANTS = ["basic", "custom"] as const;
export type Variant = (typeof VARIANTS)[number];

export const normalizeBsp = (raw: string): string =>
  raw.replace(/\s+/g, "").toUpperCase();

export function normalizeMobile(raw: string): string {
  const digits = raw.replace(/[\s()-]/g, "").replace(/^\+/, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

export const orderSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  mobile: z
    .string()
    .transform(normalizeMobile)
    .refine((m) => /^[6-9]\d{9}$/.test(m), "Enter a valid 10-digit mobile number"),
  bsp: z
    .string()
    .transform(normalizeBsp)
    .refine((b) => /^[A-Z0-9/_-]{3,24}$/.test(b), "Enter a valid BSP number"),
  email: z
    .union([z.literal(""), z.email("Enter a valid email")])
    .optional()
    .transform((v) => v || undefined),
  variant: z.enum(VARIANTS),
  // Personalization only. Ready-made orders ignore these.
  size: z.enum(SIZE_KEYS).default(DEFAULT_SIZE),
  orientation: z.enum(["portrait", "landscape"] satisfies Orientation[]).default("portrait"),
  // The real per-day limit is enforced by the database against the live setting; this is only the sanity ceiling.
  qty: z.coerce.number().int().min(1).max(MAX_DAILY_LIMIT),
  note: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => v || undefined),
});

export type OrderInput = z.infer<typeof orderSchema>;

const startsWith = (b: Uint8Array, sig: number[], at = 0) =>
  sig.every((v, i) => b[at + i] === v);

/** Detect by magic bytes, never by filename or client-reported MIME type. */
export function detectImageType(b: Uint8Array): "jpg" | "png" | "webp" | null {
  if (startsWith(b, [0xff, 0xd8, 0xff])) return "jpg";
  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWith(b, [0x52, 0x49, 0x46, 0x46]) && startsWith(b, [0x57, 0x45, 0x42, 0x50], 8))
    return "webp";
  return null;
}
