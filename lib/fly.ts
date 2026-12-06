/**
 * Fly-to-cart plumbing. A click handler calls flyToCart(); the FlyLayer component (mounted once in the
 * layout) listens for "sns:fly" and animates a copy of the sticker to the cart icon. "sns:landed" tells
 * the cart badge to pop. With reduced motion, or when there is nothing to fly, only the pop happens.
 */
export const FLY_EVENT = "sns:fly";
export const LANDED_EVENT = "sns:landed";

export type FlyDetail = {
  src: string;
  from: { x: number; y: number; w: number; h: number };
  to: { x: number; y: number };
};

export function flyToCart(trigger: HTMLElement): void {
  const landed = (): void => {
    window.dispatchEvent(new Event(LANDED_EVENT));
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return landed();

  const target = document.querySelector<HTMLElement>("[data-cart-target]");
  const root = trigger.closest<HTMLElement>("[data-fly-source]") ?? document.querySelector<HTMLElement>("[data-fly-main]");
  const img = root?.querySelector<HTMLImageElement>("img");
  if (!target || !img) return landed();

  const r = img.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  if (r.width === 0 || t.width === 0) return landed();

  const detail: FlyDetail = {
    src: img.currentSrc || img.src,
    from: { x: r.left, y: r.top, w: r.width, h: r.height },
    to: { x: t.left + t.width / 2, y: t.top + t.height / 2 },
  };
  window.dispatchEvent(new CustomEvent<FlyDetail>(FLY_EVENT, { detail }));
}
