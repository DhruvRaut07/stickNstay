import type { ReactNode } from "react";
import { MagnetFace, type FaceKey } from "./MagnetFace";

const stroke = { fill: "none", stroke: "#1b1b2f", strokeWidth: 3.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Small drawn magnets that sit on a scene. Position and size are percentages of the scene. */
function Mini({ face, className, rot }: { face: FaceKey; className: string; rot: number }) {
  return (
    <span className={`absolute aspect-[5/7] overflow-hidden rounded-[3px] shadow-[0_6px_10px_-4px_rgba(27,27,47,0.55)] ${className}`} style={{ transform: `rotate(${rot}deg)` }}>
      <MagnetFace face={face} />
    </span>
  );
}

export type Scene = { name: string; note: string; bg: string; art: ReactNode };

/** The four places a magnet sticks, drawn as simple line scenes with magnets on them. */
export const SCENES: Scene[] = [
  {
    name: "Fridge",
    note: "Instant kitchen personality.",
    bg: "bg-accent",
    art: (
      <>
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" {...stroke}>
          <rect x="26" y="8" width="48" height="86" rx="8" fill="#fff" />
          <path d="M26 38h48M33 20v10M33 47v18" />
        </svg>
        <Mini face="chai" className="left-[34%] top-[44%] w-[17%]" rot={-6} />
        <Mini face="main" className="left-[53%] top-[55%] w-[15%]" rot={5} />
      </>
    ),
  },
  {
    name: "Locker",
    note: "A grey door becomes a gallery.",
    bg: "bg-[#cfe8d6]",
    art: (
      <>
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" {...stroke}>
          <rect x="14" y="10" width="34" height="82" rx="4" fill="#fff" />
          <rect x="52" y="10" width="34" height="82" rx="4" fill="#fff" />
          <path d="M20 26h22M58 26h22M44 52v8M56 52v8" />
        </svg>
        <Mini face="study" className="left-[18%] top-[34%] w-[22%]" rot={-4} />
        <Mini face="vibes" className="left-[58%] top-[40%] w-[20%]" rot={6} />
      </>
    ),
  },
  {
    name: "Cupboard",
    note: "Almirah glow-up, no nails.",
    bg: "bg-[#f8c6c6]",
    art: (
      <>
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" {...stroke}>
          <path d="M16 90V32h68v58M10 90h80M16 32l12-18h44l12 18M42 50v18M58 50v18" fill="#fff" />
        </svg>
        <Mini face="hostel" className="left-[20%] top-[46%] w-[17%]" rot={-5} />
        <Mini face="chai" className="left-[66%] top-[50%] w-[15%]" rot={4} />
      </>
    ),
  },
  {
    name: "Whiteboard",
    note: "Goals, memes and memories.",
    bg: "bg-[#c9dcf5]",
    art: (
      <>
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" {...stroke}>
          <rect x="8" y="16" width="84" height="56" rx="5" fill="#fff" />
          <path d="M32 72l-8 16M68 72l8 16M20 32h26M20 44h40" />
        </svg>
        <Mini face="main" className="left-[62%] top-[24%] w-[15%]" rot={6} />
        <Mini face="study" className="left-[78%] top-[38%] w-[12%]" rot={-5} />
      </>
    ),
  },
];
