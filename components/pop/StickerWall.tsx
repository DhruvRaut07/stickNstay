import Image from "next/image";
import { WALL } from "./stickers";

/** Two slow rows of real designs, moving opposite ways (CSS transform only; paused on hover and for reduced motion). */
export function StickerWall() {
  const row = (items: readonly string[], rev: boolean) => (
    <div className="marquee">
      <div className={`marquee-track gap-4 ${rev ? "marquee-rev" : ""}`} style={{ animationDuration: "70s" }}>
        {[0, 1].map((c) => (
          <div key={c} className="flex flex-none gap-4 pr-4" aria-hidden={c === 1}>
            {items.map((src) => (
              <div key={src} className="size-36 flex-none rounded-[22px] border border-line bg-white p-3 sm:size-44">
                <Image src={src} alt="" width={400} height={400} sizes="176px" className="size-full object-contain" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-4">
      {row(WALL.slice(0, 5), false)}
      {row(WALL.slice(5), true)}
    </div>
  );
}
