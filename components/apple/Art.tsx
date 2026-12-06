import type { FaceKey } from "./MagnetFace";
import { MagnetFace } from "./MagnetFace";

/** A pasted product image when there is one, otherwise a drawn magnet face. Fills its parent. */
export function Art({ src, face, alt = "" }: { src?: string | null; face: FaceKey; alt?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className="size-full object-cover" loading="lazy" decoding="async" />;
  }
  return <MagnetFace face={face} />;
}
