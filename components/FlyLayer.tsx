"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { FLY_EVENT, LANDED_EVENT, type FlyDetail } from "@/lib/fly";

type Flight = FlyDetail & { id: number };

let nextId = 0;

/** Draws the sticker that flies to the cart. Mounted once; renders nothing until someone adds an item. */
export function FlyLayer() {
  const [flights, setFlights] = useState<Flight[]>([]);

  useEffect(() => {
    const onFly = (e: Event) => {
      const detail = (e as CustomEvent<FlyDetail>).detail;
      setFlights((list) => [...list.slice(-3), { ...detail, id: nextId++ }]);
    };
    window.addEventListener(FLY_EVENT, onFly);
    return () => window.removeEventListener(FLY_EVENT, onFly);
  }, []);

  const land = (id: number) => {
    setFlights((list) => list.filter((f) => f.id !== id));
    window.dispatchEvent(new Event(LANDED_EVENT));
  };

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      {flights.map((f) => (
        <motion.img
          key={f.id}
          src={f.src}
          alt=""
          style={{ position: "fixed", left: f.from.x, top: f.from.y, width: f.from.w, height: f.from.h, objectFit: "contain" }}
          initial={{ x: 0, y: 0, scale: 1, rotate: 0 }}
          animate={{
            x: f.to.x - (f.from.x + f.from.w / 2),
            y: f.to.y - (f.from.y + f.from.h / 2),
            scale: 0.16,
            rotate: -20,
          }}
          // x eases out and y eases in, so the path curves like a tossed sticker instead of a straight slide
          transition={{
            x: { duration: 0.62, ease: [0.25, 0.1, 0.3, 1] },
            y: { duration: 0.62, ease: [0.55, 0, 0.85, 0.45] },
            scale: { duration: 0.62, ease: "easeInOut" },
            rotate: { duration: 0.62, ease: "easeOut" },
          }}
          onAnimationComplete={() => land(f.id)}
        />
      ))}
    </div>
  );
}
