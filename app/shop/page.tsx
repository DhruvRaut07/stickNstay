import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ShopBrowser, type Sort } from "@/components/ShopBrowser";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getCategories, getProducts } from "@/lib/catalog";
import { named } from "@/lib/images";
import { parsePage } from "@/lib/pagination";
import { getDailyLimit, getPrices } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Shop: StickNstay",
  description: "Browse ready-made 10 × 7 cm magnet designs by category, or personalize your own magnet with a photo and a size.",
};

type Props = { searchParams: Promise<{ category?: string; page?: string; q?: string; sort?: string }> };


// 12 cells = 3 rows of 4. The "make your own" card takes the first cell of "All", so it counts too.
const PAGE_SIZE = 12;



export default async function ShopPage({ searchParams }: Props) {
  const { category, page: rawPage, q: rawQ, sort: rawSort } = await searchParams;
  const q = (rawQ ?? "").trim().slice(0, 60);
  const sort: Sort = rawSort === "az" || rawSort === "za" ? rawSort : "featured";
  // One round trip: the catalog is small (56 rows), so the browser filters it in memory.
  const [categories, products, prices, limit] = await Promise.all([getCategories(), getProducts(), getPrices(), getDailyLimit()]);

  // Cover tiles: paste public/products/shop/covers/<category-slug>.webp to show one for a category.
  const covers = Object.fromEntries(categories.map((c) => [c.slug, named("shop/covers", c.slug)?.src ?? null]));

  return (
    <>
      <SiteHeader />
      <main>
        <PageHero
          eyebrow="Shop"
          title="Pick your magnet."
          stickers={["01-motivation/start-before-ready", "06-gen-z-and-funny/no-thoughts-just-vibes"]}
        >
          Ready-made 10 × 7 cm magnets at ₹{prices.basic} each. Up to {limit} per student per day.
        </PageHero>

        <section className="mx-auto max-w-5xl px-5 py-16">
          <ShopBrowser
            categories={categories}
            products={products}
            prices={prices}
            covers={covers}
            emptyImage={named("shared", "empty-search")?.src ?? null}
            pageSize={PAGE_SIZE}
            initial={{ category: category ?? null, q, sort, page: parsePage(rawPage) }}
          />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
