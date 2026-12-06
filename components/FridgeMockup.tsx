/**
 * The magnet on a fridge door, drawn in CSS (no photo needed). Scale is honest: the door
 * section shown is ~20 inches wide, so a 5-inch magnet takes a quarter of the width.
 */
export function FridgeMockup({
  src,
  alt,
  shape = "sticker",
  widthIn = 5,
  heightIn = 7,
  className = "",
}: {
  src: string;
  alt: string;
  /** "sticker" = die-cut artwork; "card" = the photo filling a plain rectangle (Personalization). */
  shape?: "sticker" | "card";
  /** Print size in inches, drawn to scale on a door section about 20 in wide. */
  widthIn?: number;
  heightIn?: number;
  className?: string;
}) {
  return (
    <figure className={`m-0 ${className}`}>
      <div
        className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-[28px] border border-line shadow-[var(--shadow-card)]"
        style={{
          background:
            "linear-gradient(100deg, #e9ecef 0%, #f8f9fa 22%, #dfe3e7 48%, #f4f5f7 74%, #d9dde2 100%)",
        }}
      >
        {/* door handle */}
        <div
          aria-hidden="true"
          className="absolute bottom-[12%] left-[6%] top-[12%] w-[5%] rounded-full"
          style={{ background: "linear-gradient(90deg, #aab0b8, #eceff2 45%, #9aa1aa)" }}
        />
        {/* freezer seam */}
        <div aria-hidden="true" className="absolute inset-x-0 top-[30%] h-[2px] bg-black/10" />
        {/* soft reflection */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "linear-gradient(115deg, transparent 40%, rgba(255,255,255,.55) 50%, transparent 60%)" }}
        />
        {/* the magnet, to scale: the view is about 20 inches wide */}
        <div
          className="absolute left-[44%] top-[40%]"
          style={{
            width: `${Math.min(widthIn / 20, 0.9) * 100}%`,
            aspectRatio: `${widthIn} / ${heightIn}`,
            transform: "translateX(-50%) rotate(-3deg)",
            filter: "drop-shadow(0 3px 2px rgba(0,0,0,.28)) drop-shadow(0 8px 10px rgba(0,0,0,.18))",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className={`size-full select-none ${shape === "card" ? "rounded-[4%] object-cover" : "object-contain"}`}
          />
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm text-muted">Drawn to scale on a fridge door.</figcaption>
    </figure>
  );
}
