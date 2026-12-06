"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { FAN } from "./stickers";

// Fan of cards: rotation, lift and horizontal offset per card (adapted from the "Hero Section with Cards" idea on 21st.dev).
const POSE = [
  { r: -14, y: 34, x: 0 },
  { r: -7, y: 12, x: 0 },
  { r: 0, y: 0, x: 0 },
  { r: 7, y: 12, x: 0 },
  { r: 14, y: 34, x: 0 },
] as const;

/** Five real stickers fanned out. Cards spring into place (transform only, never hidden) and lift on hover. */
export function StickerFan() {
  const calm = useReducedMotion();
  return (
    <div className="relative mx-auto flex h-[230px] max-w-[1000px] items-start justify-center sm:h-[330px] lg:h-[380px]" aria-label="Sample designs">
      {FAN.map((s, i) => {
        const p = POSE[i];
        return (
          <motion.div
            key={s.src}
            suppressHydrationWarning
            initial={calm ? false : { y: p.y + 70, rotate: 0, scale: 0.92 }}
            animate={{ y: p.y, rotate: p.r, scale: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.1 + i * 0.07 }}
            whileHover={calm ? undefined : { y: p.y - 18, rotate: p.r * 0.5, scale: 1.05, zIndex: 20 }}
            className="-mx-3 aspect-[5/6] w-[34vw] max-w-[210px] flex-none rounded-[22px] border border-line bg-white p-2.5 shadow-[0_14px_30px_-12px_rgba(26,19,64,0.45)] sm:-mx-4 sm:w-[22vw] sm:rounded-[28px] sm:p-4"
            style={{ zIndex: i === 2 ? 10 : 5 - Math.abs(i - 2) }}
          >
            <Image src={s.src} alt={s.alt} width={800} height={800} sizes="(min-width:1024px) 210px, 34vw" priority={i === 2} className="size-full object-contain" />
          </motion.div>
        );
      })}
    </div>
  );
}
