"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { Art } from "./Art";
import type { FaceKey } from "./MagnetFace";

const MAGNETS: { face: FaceKey; cls: string; rot: number }[] = [
  { face: "chai", cls: "left-[7%] top-[9%] w-[46%]", rot: -5 },
  { face: "study", cls: "left-[44%] top-[22%] w-[48%]", rot: 4 },
  { face: "main", cls: "left-[12%] top-[52%] w-[40%]", rot: -2 },
];

const Sparkle = ({ className }: { className: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={`absolute ${className}`} fill="currentColor">
    <path d="M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z" />
  </svg>
);

/**
 * The hero's product stage: a fridge door with three magnets, on a yellow stage with floating tags. It is fully
 * visible on load. As you scroll past it eases up and the magnets drift apart slightly (transform only). Reduced
 * motion: static. Pasted images in home/hero replace the drawn magnets.
 */
export function HeroStage({ images, price, label }: { images: string[]; price: number; label: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo("[data-stage]", { scale: 0.95, y: 0 }, { scale: 1, y: -22, ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom 25%", scrub: 0.5 } });
        gsap.utils.toArray<HTMLElement>("[data-mag]", root.current).forEach((el, i) => {
          gsap.fromTo(el, { y: 0 }, { y: -18 - i * 14, ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "bottom 15%", scrub: 0.6 } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mx-auto w-full max-w-[1100px] px-4 sm:px-6">
      <div
        data-stage
        className="relative aspect-[4/4.1] overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#ffd45c,#f5be2b)] shadow-[0_40px_80px_-40px_rgba(27,27,47,0.5)] will-change-transform sm:aspect-[16/10] sm:rounded-[44px]"
      >
        <div aria-hidden="true" className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(27,27,47,0.2)_1.5px,transparent_1.5px)] [background-size:26px_26px]" />
        <div aria-hidden="true" className="absolute -bottom-[55%] left-1/2 aspect-square w-[125%] -translate-x-1/2 rounded-full bg-[#fff6e9]/45" />

        {/* the fridge door */}
        <div className="absolute inset-x-[12%] bottom-0 top-[7%] rounded-t-[28px] bg-[linear-gradient(100deg,#eceff2_0%,#fbfcfd_30%,#dfe3e8_58%,#f4f5f7_82%,#d6dbe1_100%)] shadow-[0_30px_60px_-20px_rgba(27,27,47,0.55)] sm:inset-x-[28%]">
          <div aria-hidden="true" className="absolute inset-x-0 top-[34%] h-[3px] bg-fg/10" />
          <div aria-hidden="true" className="absolute right-[6%] top-[8%] h-[22%] w-[3.4%] rounded-full bg-[linear-gradient(90deg,#aab0b8,#f3f5f7_45%,#9aa1aa)] shadow-[2px_3px_6px_rgba(0,0,0,0.25)]" />
          <div aria-hidden="true" className="absolute right-[6%] top-[42%] h-[34%] w-[3.4%] rounded-full bg-[linear-gradient(90deg,#aab0b8,#f3f5f7_45%,#9aa1aa)] shadow-[2px_3px_6px_rgba(0,0,0,0.25)]" />
          {MAGNETS.map((m, i) => (
            <div key={m.face} data-mag className={`absolute will-change-transform ${m.cls}`}>
              <div
                className="aspect-[5/7] overflow-hidden rounded-[6px] shadow-[0_14px_22px_-8px_rgba(27,27,47,0.6)]"
                style={{ transform: `rotate(${m.rot}deg)` }}
              >
                <Art src={images[i]} face={m.face} />
              </div>
            </div>
          ))}
        </div>

        {/* floating tags and sparkles fill the sides of the stage */}
        <Sparkle className="left-[6%] top-[14%] size-8 text-[#1b1b2f] sm:size-12" />
        <Sparkle className="left-[16%] top-[58%] size-5 text-white sm:size-7" />
        <Sparkle className="right-[7%] top-[12%] size-6 text-white sm:size-9" />
        <Sparkle className="right-[15%] top-[62%] size-8 text-[#e63946] sm:size-10" />
        <p className="absolute left-4 top-[40%] -rotate-6 rounded-full bg-fg px-4 py-2 text-sm font-bold text-white shadow-lg sm:left-[6%] sm:text-base">{label}</p>
        <p className="absolute right-4 top-[46%] rotate-6 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-lg sm:right-[6%] sm:text-base">from ₹{price}</p>
        <p className="absolute bottom-5 left-4 hidden rounded-full bg-[#fff6e9] px-4 py-2 text-sm font-bold shadow-lg sm:block sm:left-[7%]">Cash on delivery</p>
        <p className="absolute bottom-5 right-4 hidden rounded-full bg-[#fff6e9] px-4 py-2 text-sm font-bold shadow-lg sm:block sm:right-[7%]">IBS Mumbai only</p>
      </div>
    </div>
  );
}
