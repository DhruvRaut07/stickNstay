/**
 * Personalization sizes. Each preset is named by its short and long side in inches. Orientation (portrait or
 * landscape) only flips which side is the width, so 5x7 and 7x5 cost the same. The price is per preset.
 */
export const SIZE_PRESETS = [
  { key: "5x7", short: 5, long: 7 },
  { key: "5x8", short: 5, long: 8 },
  { key: "5x10", short: 5, long: 10 },
  { key: "10x10", short: 10, long: 10 },
] as const;

export type SizeKey = (typeof SIZE_PRESETS)[number]["key"];
export const SIZE_KEYS = SIZE_PRESETS.map((s) => s.key) as unknown as readonly [SizeKey, ...SizeKey[]];
export const DEFAULT_SIZE: SizeKey = "5x7";

export type Orientation = "portrait" | "landscape";
export type Unit = "in" | "cm";

const CM_PER_INCH = 2.54;

export const presetOf = (key: SizeKey) => SIZE_PRESETS.find((s) => s.key === key) ?? SIZE_PRESETS[0];
export const isSquare = (key: SizeKey): boolean => presetOf(key).short === presetOf(key).long;

/** Width and height in inches for a preset and orientation. Square presets ignore orientation. */
export function dimensions(key: SizeKey, orientation: Orientation): { w: number; h: number } {
  const { short, long } = presetOf(key);
  return orientation === "landscape" ? { w: long, h: short } : { w: short, h: long };
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** "5 × 7 in" or "12.7 × 17.8 cm". */
export function sizeLabel(w: number, h: number, unit: Unit = "in"): string {
  if (unit === "cm") return `${round1(w * CM_PER_INCH)} × ${round1(h * CM_PER_INCH)} cm`;
  return `${w} × ${h} in`;
}

/** Back from stored dimensions to a preset key, or null when they are not one of ours. */
export function keyFromDimensions(w: number, h: number): SizeKey | null {
  const short = Math.min(w, h);
  const long = Math.max(w, h);
  return SIZE_PRESETS.find((s) => s.short === short && s.long === long)?.key ?? null;
}

const AREA_OF_BASE = 5 * 7;

/**
 * Price for a size when the database has no specific price for it: scale the 5x7 price by area and round to
 * the nearest 5 rupees. The database value (settings key price_custom_<size>) always wins when present.
 */
export function fallbackSizePrice(basePrice: number, key: SizeKey): number {
  if (key === DEFAULT_SIZE) return basePrice;
  const { short, long } = presetOf(key);
  const scaled = (basePrice * short * long) / AREA_OF_BASE;
  return Math.max(5, Math.round(scaled / 5) * 5);
}
