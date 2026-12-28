"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { DESKTOP, gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { dimensions, SIZE_PRESETS, sizeLabel, type SizeKey } from "@/lib/sizes";
import { Art } from "./Art";
import type { FaceKey } from "./MagnetFace";

const FACE_BY_SIZE: FaceKey[] = ["chai", "main", "vibes", "study"];

type Props = { sizes: Record<SizeKey, number>; image: string | null };

const SCALE = 4.2; // percent of the stage per cm: 18 cm fills about 76%

/** Short tap-target text: "10×7", or "Film" for the film-strip. */
const chip = (s: (typeof SIZE_PRESETS)[number]) => ("name" in s ? "Film" : s.key.replace("x", "×"));

const presetFor = (k: SizeKey) => SIZE_PRESETS.find((s) => s.key === k) ?? SIZE_PRESETS[0];

function MagnetLayer({ k, image, n }: { k: SizeKey; image: string | null; n: number }) {
  const { w, h } = dimensions(k);
  return (
    <div
      data-layer
      className="absolute left-1/2 top-1/2 will-change-transform"
      style={{ width: `${w * SCALE}%`, height: `${h * SCALE}%`, transform: "translate(-50%, -50%)" }}
    >
      <div className="size-full overflow-hidden rounded-[8px] bg-white shadow-[0_26px_44px_-16px_rgba(27,27,47,0.5)]">
        <Art src={image} face={FACE_BY_SIZE[n]} />
      </div>
      {/* measurement lines, like a spec drawing */}
      <div aria-hidden="true" className="absolute -top-7 inset-x-0 flex items-center gap-2 text-sm font-bold text-fg/70">
        <span className="h-px flex-1 bg-fg/40" />
        {"name" in presetFor(k) ? "" : `${w} cm`}
        <span className="h-px flex-1 bg-fg/40" />
      </div>
      <div aria-hidden="true" className="absolute -left-9 inset-y-0 flex flex-col items-center gap-2 text-sm font-bold text-fg/70">
        <span className="w-px flex-1 bg-fg/40" />
        <span className="[writing-mode:vertical-rl] rotate-180">{"name" in presetFor(k) ? "" : `${h} cm`}</span>
        <span className="w-px flex-1 bg-fg/40" />
      </div>
    </div>
  );
}

const Price = ({ n }: { n: number }) => <span className="tabular-nums">₹{n}</span>;

/**
 * "Pick a size." On desktop the stage stays in view while you scroll, and the magnet swaps size with the price
 * following (native sticky, scroll-scrubbed, opacity and scale only). On phones, and with reduced motion, it is
 * four tap targets with the same stage: no scroll tricks.
 */
export function SizeStory({ sizes, image }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [i, setI] = useState(1);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const layers = gsap.utils.toArray<HTMLElement>("[data-d-layer] [data-layer]", root.current);
        const infos = gsap.utils.toArray<HTMLElement>("[data-d-info]", root.current);
        if (layers.length < 2) return;
        gsap.set(layers.slice(1), { autoAlpha: 0, scale: 0.9 });
        gsap.set(infos.slice(1), { autoAlpha: 0, y: 18 });
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 } });
        for (let n = 1; n < layers.length; n++) {
          tl.to(layers[n - 1], { autoAlpha: 0, scale: 1.08, duration: 0.4 }, n - 0.25)
            .to(infos[n - 1], { autoAlpha: 0, y: -18, duration: 0.3 }, n - 0.25)
            .fromTo(layers[n], { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, n)
            .fromTo(infos[n], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.4 }, n + 0.05);
        }
        tl.to({}, { duration: 0.6 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const p = SIZE_PRESETS[i];
  return (
    <div ref={root}>
      {/* Desktop: sticky, scroll-driven */}
      <div className="hidden md:motion-safe:block" style={{ height: "300vh" }}>
        <div className="sticky top-0 grid h-screen items-center">
          <div className="mx-auto grid w-full max-w-[1180px] grid-cols-[1fr_1.1fr] items-center gap-16 px-10">
            <div className="relative h-[220px]">
              {SIZE_PRESETS.map((s) => (
                <div key={s.key} data-d-info className="absolute inset-0">
                  <p className="text-xl font-semibold text-muted">{sizeLabel(s.key)}</p>
                  <p className="mt-2 text-[clamp(4rem,8vw,6.5rem)] leading-none font-bold tracking-[-0.03em]"><Price n={sizes[s.key]} /></p>
                  <p className="mt-4 max-w-[26ch] text-lg text-muted">Your photo fills the whole magnet.</p>
                </div>
              ))}
            </div>
            <div data-d-layer className="relative mx-auto aspect-square w-full max-w-[520px] rounded-[44px] bg-white shadow-[0_30px_60px_-30px_rgba(27,27,47,0.3)] [background-image:radial-gradient(#d9d2c3_1.5px,transparent_1.5px)] [background-size:24px_24px]">
              {SIZE_PRESETS.map((s, n) => (
                <MagnetLayer key={s.key} k={s.key} image={image} n={n} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Phones and reduced motion */}
      <div className="md:motion-safe:hidden">
        <div className="mx-auto max-w-[1180px] px-5 sm:px-10">
          <div className="relative mx-auto aspect-square w-full max-w-[460px] rounded-[32px] bg-white shadow-[0_24px_50px_-28px_rgba(27,27,47,0.3)] [background-image:radial-gradient(#d9d2c3_1.5px,transparent_1.5px)] [background-size:22px_22px]" aria-hidden="true">
            {SIZE_PRESETS.map((s, n) => (
              <motion.div
                key={s.key}
                className="absolute inset-0"
                initial={false}
                animate={{ opacity: n === i ? 1 : 0, scale: n === i ? 1 : 0.92 }}
                transition={reduce ? { duration: 0 } : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <MagnetLayer k={s.key} image={image} n={n} />
              </motion.div>
            ))}
          </div>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-lg font-semibold text-muted">{sizeLabel(p.key)}</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={p.key}
                  className="text-6xl leading-none font-bold tracking-[-0.03em] tabular-nums"
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  ₹{sizes[p.key]}
                </motion.p>
              </AnimatePresence>
            </div>
            <Link href="/order?variant=custom" className="btn btn-night press h-12 px-6">Personalize</Link>
          </div>

          <div className="mt-6 grid grid-cols-4 gap-2" role="group" aria-label="Choose a size">
            {SIZE_PRESETS.map((s, n) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={n === i}
                onClick={() => setI(n)}
                className={`min-h-12 rounded-full border-2 text-sm font-bold transition-colors ${n === i ? "border-fg bg-fg text-white" : "border-line bg-surface"}`}
              >
                {chip(s)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
