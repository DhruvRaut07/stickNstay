import type { ReactNode } from "react";
import { imagesIn } from "@/lib/images";
import { ProductImage } from "./ProductImage";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  /** Kept for existing callers. The two edge images now come from public/products/shared/page-hero. */
  stickers?: readonly [string, string];
};

/** Sunshine band that opens every inner page. */
export function PageHero({ eyebrow, title, children, stickers }: PageHeroProps) {
  const art = imagesIn("shared/page-hero");
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div aria-hidden="true" className="aurora"><i /><i /><i /></div>
      {stickers && (
        <>
          <ProductImage optional src={art[0]?.src} alt="" hint="shared/page-hero" rotate={-8} className="absolute -left-6 top-1/2 hidden w-44 -translate-y-1/2 md:block lg:left-6 lg:w-52" />
          <ProductImage optional src={art[1]?.src} alt="" hint="shared/page-hero" rotate={8} className="absolute -right-6 top-1/2 hidden w-44 -translate-y-1/2 md:block lg:right-6 lg:w-52" />
        </>
      )}
      <div className="relative mx-auto max-w-5xl px-5 pb-16 pt-14 text-center sm:pb-20 sm:pt-20">
        <p className="eyebrow mb-5">{eyebrow}</p>
        <h1 className="display mx-auto max-w-3xl">{title}</h1>
        {children && <p className="mx-auto mt-5 max-w-xl text-lg text-muted sm:text-xl">{children}</p>}
      </div>
    </section>
  );
}
