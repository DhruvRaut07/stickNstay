import "server-only";
import fs from "node:fs";
import path from "node:path";
import { MANIFEST, STICKER_MANIFEST } from "./image-manifest";

/**
 * Product images live in public/products/<section>/... and are picked up by folder, so pasting a file is all
 * it takes. In development the folder is read live (paste, refresh). In production the list generated at build
 * time (scripts/sync-images.mjs) is used, because the public folder is not always readable at runtime.
 */
const EXT = /\.(webp|png|jpe?g|avif)$/i;
const ROOT = path.join(/* turbopackIgnore: true */ process.cwd(), "public", "products");

export type Img = { src: string; title: string };
export type ImgGroup = { key: string; title: string; items: Img[] };

function scan(dir = ROOT, rel = ""): string[] {
  let names: string[];
  try {
    names = fs.readdirSync(/* turbopackIgnore: true */ dir);
  } catch {
    return [];
  }
  return names
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .flatMap((name) => {
      if (name.startsWith(".") || name.startsWith("_")) return [];
      const full = path.join(dir, name);
      const r = rel ? `${rel}/${name}` : name;
      if (fs.statSync(/* turbopackIgnore: true */ full).isDirectory()) return scan(full, r);
      return EXT.test(name) ? [r] : [];
    });
}

const files = (): readonly string[] => (process.env.NODE_ENV === "production" ? MANIFEST : scan());

/** "chai-over-everything.webp" -> "Chai over everything" */
export const humanize = (file: string): string => {
  const base = file.replace(/\.[^.]+$/, "").replace(/^\d+[-_ ]+/, "").replace(/[-_]+/g, " ").trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : "Design";
};

const toImg = (rel: string): Img => ({ src: `/products/${rel}`, title: humanize(rel.split("/").pop() ?? "") });

/** Images directly inside a folder (not its subfolders), in filename order. */
export function imagesIn(folder: string): Img[] {
  const prefix = `${folder.replace(/\/$/, "")}/`;
  return files()
    .filter((f) => f.startsWith(prefix) && !f.slice(prefix.length).includes("/"))
    .map(toImg);
}

/** One level of subfolders, each with its images. The folder name becomes the group title. */
export function groupsIn(folder: string): ImgGroup[] {
  const prefix = `${folder.replace(/\/$/, "")}/`;
  const groups = new Map<string, Img[]>();
  for (const f of files()) {
    if (!f.startsWith(prefix)) continue;
    const parts = f.slice(prefix.length).split("/");
    if (parts.length !== 2) continue;
    groups.set(parts[0], [...(groups.get(parts[0]) ?? []), toImg(f)]);
  }
  return [...groups].map(([key, items]) => ({ key, title: humanize(key), items }));
}

/** The first image in a folder, or null. */
export const firstIn = (folder: string): Img | null => imagesIn(folder)[0] ?? null;

/** An image named exactly `name` (any extension) inside a folder, or null. */
export function named(folder: string, name: string): Img | null {
  return imagesIn(folder).find((i) => i.src.replace(/\.[^.]+$/, "").endsWith(`/${name}`)) ?? null;
}

/**
 * True when an image URL points at a file that exists: either a pasted /products/... image or one of the original
 * /stickers/... library. Anything else (a path to a file that is gone) is false.
 */
export function productFileExists(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith("/stickers/")) {
    const rel = url.slice("/stickers/".length);
    if (process.env.NODE_ENV === "production") return STICKER_MANIFEST.includes(rel);
    return fs.existsSync(path.join(/* turbopackIgnore: true */ process.cwd(), "public", "stickers", rel));
  }
  if (!url.startsWith("/products/")) return false;
  return files().includes(url.slice("/products/".length));
}
