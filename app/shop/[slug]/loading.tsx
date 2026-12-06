import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

/** Product page placeholder: a blank sticker on the left, text lines on the right. */
export default function ProductLoading() {
  return (
    <>
      <SiteHeader />
      <main aria-busy="true" className="mx-auto max-w-5xl px-5 py-12">
        <div className="bone h-4 w-40" aria-hidden="true" />
        <div className="mt-8 grid gap-12 md:grid-cols-2" aria-hidden="true">
          <div className="peel mx-auto aspect-square w-full max-w-sm rounded-[28px]" />
          <div>
            <div className="bone h-4 w-28" />
            <div className="bone mt-4 h-10 w-3/4" />
            <div className="bone mt-6 h-8 w-24" />
            <div className="bone mt-6 h-4 w-full" />
            <div className="bone mt-2 h-4 w-5/6" />
            <div className="bone mt-8 h-12 w-48" />
          </div>
        </div>
        <p className="sr-only" role="status">
          Loading the design
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
