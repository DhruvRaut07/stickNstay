import type { ReactNode } from "react";

export type FaceKey = "chai" | "main" | "study" | "vibes" | "hostel";

type Face = { bg: string; fg: string; lines: ReactNode; doodle: ReactNode };

const STAR = "M50 4l11 28 30 2-23 19 8 29-26-16-26 16 8-29L9 34l30-2z";

/** Drawn magnet faces: bold type and simple shapes in the brand palette. Placeholders until real designs are pasted. */
const FACES: Record<FaceKey, Face> = {
  chai: {
    bg: "#ffd45c",
    fg: "#1b1b2f",
    lines: (
      <>
        <span className="block text-[26cqw] leading-[0.9] font-bold text-[#e63946]">chai</span>
        <span className="mt-[3cqw] block text-[11cqw] leading-none font-bold">&gt; everything</span>
      </>
    ),
    doodle: (
      <svg viewBox="0 0 100 100" className="absolute -right-[8cqw] -top-[8cqw] w-[44cqw] opacity-90" fill="none" stroke="#1b1b2f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 46h44v14a22 22 0 0 1-22 22h0a22 22 0 0 1-22-22zM68 52h6a8 8 0 0 1 0 16h-6" />
        <path d="M34 36c-4-6 4-8 0-14M48 36c-4-6 4-8 0-14M62 36c-4-6 4-8 0-14" />
      </svg>
    ),
  },
  main: {
    bg: "#f8c6c6",
    fg: "#1b1b2f",
    lines: (
      <>
        <span className="block text-[12cqw] leading-none font-bold">main</span>
        <span className="block text-[15cqw] leading-none font-bold">character</span>
        <span className="mt-[2cqw] block text-[21cqw] leading-none font-bold text-[#c9283a]">energy</span>
      </>
    ),
    doodle: (
      <svg viewBox="0 0 100 100" className="absolute -left-[6cqw] -bottom-[6cqw] w-[34cqw]" fill="#ffd45c" stroke="#1b1b2f" strokeWidth="4" strokeLinejoin="round">
        <path d={STAR} />
      </svg>
    ),
  },
  study: {
    bg: "#1b1b2f",
    fg: "#fff6e9",
    lines: (
      <>
        <span className="block text-[17cqw] leading-none font-bold">study now,</span>
        <span className="mt-[2cqw] block text-[21cqw] leading-none font-bold text-[#ffd45c]">nap later</span>
      </>
    ),
    doodle: (
      <svg viewBox="0 0 100 100" className="absolute -right-[4cqw] -bottom-[6cqw] w-[40cqw]" fill="none" stroke="#ffd45c" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 22a30 30 0 1 0 8 52A24 24 0 0 1 70 22z" />
        <path d="M24 30l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" strokeWidth="3" />
      </svg>
    ),
  },
  vibes: {
    bg: "#cfe8d6",
    fg: "#1b1b2f",
    lines: (
      <>
        <span className="block text-[20cqw] leading-[0.95] font-bold">good</span>
        <span className="block text-[28cqw] leading-[0.9] font-bold text-[#1b6b4a]">vibes</span>
        <span className="mt-[2cqw] block text-[14cqw] leading-none font-bold">only</span>
      </>
    ),
    doodle: (
      <svg viewBox="0 0 100 100" className="absolute -right-[10cqw] -top-[10cqw] w-[48cqw]" fill="none" stroke="#ffd45c" strokeWidth="6" strokeLinecap="round">
        <circle cx="50" cy="50" r="16" fill="#ffd45c" stroke="#1b1b2f" strokeWidth="4" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M50 18v-10" transform={`rotate(${a} 50 50)`} stroke="#1b1b2f" strokeWidth="4" />
        ))}
      </svg>
    ),
  },
  hostel: {
    bg: "#e63946",
    fg: "#fff6e9",
    lines: (
      <>
        <span className="block text-[22cqw] leading-[0.92] font-bold">hostel</span>
        <span className="mt-[2cqw] block text-[16cqw] leading-none font-bold text-[#ffd45c]">mode: on</span>
      </>
    ),
    doodle: (
      <svg viewBox="0 0 100 100" className="absolute -left-[6cqw] -top-[4cqw] w-[36cqw]" fill="none" stroke="#fff6e9" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 78V46l36-26 36 26v32z" />
        <path d="M42 78V58h16v20" />
      </svg>
    ),
  },
};

/** A drawn magnet face that fills its parent. Text scales with the magnet's own width (container query units). */
export function MagnetFace({ face, className = "" }: { face: FaceKey; className?: string }) {
  const f = FACES[face];
  return (
    <div
      aria-hidden="true"
      className={`relative size-full overflow-hidden [container-type:inline-size] ${className}`}
      style={{ background: f.bg, color: f.fg }}
    >
      {f.doodle}
      <div className="absolute inset-0 grid place-items-center p-[7cqw] text-center">
        <div>{f.lines}</div>
      </div>
    </div>
  );
}
