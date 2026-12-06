type Props = {
  /** Resolved URL from lib/images, or null when no image has been pasted yet. */
  src: string | null | undefined;
  alt: string;
  /** Folder to paste into, shown on the empty tile while developing, e.g. "home/hero". */
  hint: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  rotate?: number;
  /** Small thumbnails: no hint text on the empty tile. */
  compact?: boolean;
  /** Decorative spots: show nothing in production until an image exists (a placeholder while developing). */
  optional?: boolean;
};

/** A product image, or a clean empty tile where one has not been added yet. */
export function ProductImage({ src, alt, hint, className = "", sizes, priority = false, rotate = 0, compact = false, optional = false }: Props) {
  const style = rotate ? { transform: `rotate(${rotate}deg)` } : undefined;
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        draggable={false}
        className={`aspect-square select-none object-contain ${className}`}
        style={style}
      />
    );
  }
  if (optional && process.env.NODE_ENV === "production") return null;
  return (
    <div
      role="img"
      aria-label={`${alt} (image not added yet)`}
      className={`grid aspect-square place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-paper/70 text-muted ${className}`}
      style={style}
    >
      <span className="flex flex-col items-center gap-1 px-2 text-center">
        <svg aria-hidden="true" viewBox="0 0 24 24" className={compact ? "size-4 opacity-70" : "size-6 opacity-70"} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="m21 16-4.6-4.6a1.5 1.5 0 0 0-2.1 0L6 19.5" />
        </svg>
        {!compact && process.env.NODE_ENV !== "production" && (
          <span className="text-[10px] font-semibold leading-tight">public/products/{hint}</span>
        )}
      </span>
    </div>
  );
}
