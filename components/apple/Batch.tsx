"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Children marked data-b rise in together, staggered, as they scroll into view. One ScrollTrigger batch per
 * group, played once; transform and opacity only. Static (and fully visible) for reduced motion and no-JS.
 */
export function Batch({ children, className, stagger = 0.06 }: { children: ReactNode; className?: string; stagger?: number }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-b]", root.current);
        if (!items.length) return;
        gsap.set(items, { opacity: 0, y: 18 });
        ScrollTrigger.batch(items, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out", stagger, overwrite: true }),
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
