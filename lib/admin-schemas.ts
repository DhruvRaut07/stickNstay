import { z } from "zod";
import { MAX_DAILY_LIMIT } from "./rules";

const SLUG = /^[a-z0-9-]{1,60}$/;
// Product art lives in public/ (next/image only serves local files), so only local sticker paths are allowed.
const IMAGE_PATH = /^\/(products|stickers)(\/[a-z0-9-]+)+\.(webp|png|jpg|jpeg|avif)$/;

const blankToUndefined = (v: unknown) => (typeof v === "string" && v.trim() === "" ? undefined : v);

/** Fields an admin can set on a product. `active` is a checkbox: present = on. */
export const productSchema = z.object({
  slug: z.string().trim().regex(SLUG, "Slug: lowercase letters, numbers and dashes only"),
  name: z.string().trim().min(2, "Name is too short").max(80, "Name is too long"),
  description: z.string().trim().min(10, "Description needs at least 10 characters").max(300, "Description is too long"),
  category_slug: z.string().trim().regex(SLUG, "Pick a category"),
  image_url: z.preprocess(
    blankToUndefined,
    z.string().trim().regex(IMAGE_PATH, "Image must look like /products/shop/products/name.webp or /stickers/genre/name.webp").optional(),
  ),
  sort: z.coerce.number().int("Sort must be a whole number").min(0).max(9999),
  active: z.preprocess((v) => v === "on" || v === "true", z.boolean()),
});

export type ProductInput = z.infer<typeof productSchema>;

/** First human-readable message from a failed parse. */
export const firstIssue = (error: z.ZodError): string => error.issues[0]?.message ?? "Invalid input";

// Only paths inside /admin may be used as a post-action redirect target (blocks open redirects).
const ADMIN_PATH = /^\/admin(\/[a-z]+)?(\?[A-Za-z0-9=&%._+*~-]*)?$/;

/** Cleans admin search text and builds a PostgREST or() filter. Values are double-quoted, so `.` `@` `,` `(` are safe. */
export const searchTerm = (raw: unknown): string =>
  String(raw ?? "").replace(/[%*\\"]/g, "").trim().slice(0, 40);

export const orIlike = (columns: readonly string[], term: string): string =>
  columns.map((c) => `${c}.ilike."%${term}%"`).join(",");

/** `path` when it is a safe /admin path, else `fallback`. Use for any redirect target that came from the client. */
export const safeAdminPath = (path: unknown, fallback = "/admin"): string =>
  typeof path === "string" && ADMIN_PATH.test(path) ? path : fallback;

/** Returns `path` with `msg` appended, or falls back to `fallback` when `path` is not an admin path. */
export function adminRedirect(path: unknown, message: string, fallback = "/admin"): string {
  const base = safeAdminPath(path, fallback);
  const params = base.includes("?") ? "&" : "?";
  return `${base}${params}msg=${encodeURIComponent(message)}`;
}

/** Postgres error codes we turn into friendly text. */
export const PG = { unique: "23505", foreignKey: "23503" } as const;

/** Whole-number field from a form: "" and non-numbers fail with `label` in the message. */
const wholeNumber = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .transform((v) => Number(v))
    .refine((n) => Number.isInteger(n), `${label} must be a whole number`)
    .refine((n) => n >= min && n <= max, `${label} must be between ${min} and ${max}`);

const price = (label: string) => wholeNumber(label, 1, 9999);

/** The settings an admin can change. Keys are the rows in the `settings` table. */
export const settingsSchema = z.object({
  daily_limit: wholeNumber("Daily limit", 1, MAX_DAILY_LIMIT),
  price_basic: price("Basic price"),
  price_custom: price("Personalization 10 × 7 cm price"),
  "price_custom_6x8.5": price("Personalization 6 × 8.5 cm price"),
  "price_custom_18x4.5": price("Personalization 18 × 4.5 cm price"),
  "price_custom_film-strip": price("Personalization film-strip price"),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
