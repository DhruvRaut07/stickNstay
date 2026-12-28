/**
 * Personalization sizes, in centimetres, exactly as sold (width x height). The price is per preset and lives in the
 * `settings` table as price_custom_<key> (the default size keeps the old name price_custom).
 */
export const SIZE_PRESETS = [
  { key: "10x7", w: 10, h: 7 },
  { key: "6x8.5", w: 6, h: 8.5 },
  { key: "18x4.5", w: 18, h: 4.5 },
  // ponytail: the film-strip's real size was not given; w/h only drive the preview shape and are never shown.
  { key: "film-strip", w: 5, h: 15, name: "Film-strip magnet" },
] as const;

export type SizeKey = (typeof SIZE_PRESETS)[number]["key"];
export const SIZE_KEYS = SIZE_PRESETS.map((s) => s.key) as unknown as readonly [SizeKey, ...SizeKey[]];
export const DEFAULT_SIZE: SizeKey = "10x7";

const CM_PER_INCH = 2.54;

export const presetOf = (key: SizeKey) => SIZE_PRESETS.find((s) => s.key === key) ?? SIZE_PRESETS[0];

/** Width and height in cm. */
export const dimensions = (key: SizeKey): { w: number; h: number } => {
  const { w, h } = presetOf(key);
  return { w, h };
};

/** Inches, for the fridge preview which is drawn to an inch scale. */
export const cmToInches = (cm: number): number => cm / CM_PER_INCH;

/** "10 × 7 cm", or the preset's own name when it has one ("Film-strip magnet"). */
export function sizeLabel(key: SizeKey): string {
  const preset = presetOf(key);
  return "name" in preset ? preset.name : `${preset.w} × ${preset.h} cm`;
}

/** The size of every ready-made design in the shop (the default size). */
export const READY_MADE_SIZE = sizeLabel(DEFAULT_SIZE);

const AREA_OF_DEFAULT = 10 * 7;

/**
 * Price for a size when the database has no specific price for it: scale the default size's price by area and
 * round to the nearest 5 rupees. The database value (settings key price_custom_<size>) always wins when present.
 */
export function fallbackSizePrice(basePrice: number, key: SizeKey): number {
  if (key === DEFAULT_SIZE) return basePrice;
  const { w, h } = presetOf(key);
  return Math.max(5, Math.round((basePrice * w * h) / AREA_OF_DEFAULT / 5) * 5);
}
