"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState, type MouseEvent, type ReactNode } from "react";
import type { Category, Product } from "@/lib/catalog";
import { pageItems, paginate } from "@/lib/pagination";
import type { Prices } from "@/lib/rules";
import { CustomMagnetCard } from "./CustomMagnetCard";
import { ProductCard } from "./ProductCard";
import { ProductImage } from "./ProductImage";

export const SORTS = { featured: "Featured", az: "Name A–Z", za: "Name Z–A" } as const;
export type Sort = keyof typeof SORTS;

type Cell = Product | "custom";

type Props = {
  categories: readonly Category[];
  products: readonly Product[];
  prices: Prices;
  /** Cover image URL per category slug (categories without one get no tile). */
  covers: Record<string, string | null>;
  /** Picture for the "nothing found" state, or null. */
  emptyImage: string | null;
  pageSize: number;
  initial: { category: string | null; q: string; sort: Sort; page: number };
};

const chip = "relative inline-flex min-h-11 items-center rounded-full border-2 px-5 font-semibold transition-colors";
const pageBtn = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-2 px-4 font-semibold transition";

/** Same-tab navigation only: let ctrl/cmd/shift/middle clicks open a new tab as usual. */
const plainClick = (e: MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);

/**
 * The shop grid with its filters. Filtering happens in the browser, so tiles glide into place instead of the
 * page reloading. The URL still updates, so a filtered view can be shared or refreshed, and the chips are real
 * links that work without JavaScript.
 */
export function ShopBrowser({ categories, products, prices, covers, emptyImage, pageSize, initial }: Props) {
  const reduce = useReducedMotion();
  const [category, setCategory] = useState<string | null>(
    categories.some((c) => c.slug === initial.category) ? initial.category : null,
  );
  const [q, setQ] = useState(initial.q);
  const [sort, setSort] = useState<Sort>(initial.sort);
  const [page, setPage] = useState(initial.page);

  const needle = q.trim().toLowerCase();

  const cells = useMemo<Cell[]>(() => {
    const byName = (a: Product, b: Product) => a.name.localeCompare(b.name);
    const list = products
      .filter((p) => !category || p.categorySlug === category)
      .filter((p) => !needle || `${p.name} ${p.description} ${p.categoryName}`.toLowerCase().includes(needle))
      .sort(sort === "az" ? byName : sort === "za" ? (a, b) => byName(b, a) : () => 0);
    // The "make your own" card leads the unfiltered "All" view only.
    return category || needle ? list : ["custom", ...list];
  }, [products, category, needle, sort]);

  const paged = paginate(cells, page, pageSize);

  function hrefFor(next: { category?: string | null; q?: string; sort?: Sort; page?: number }) {
    const c = next.category === undefined ? category : next.category;
    const query = next.q === undefined ? q.trim() : next.q.trim();
    const s = next.sort ?? sort;
    const p = next.page ?? 1;
    const sp = new URLSearchParams();
    if (c) sp.set("category", c);
    if (query) sp.set("q", query);
    if (s !== "featured") sp.set("sort", s);
    if (p > 1) sp.set("page", String(p));
    const str = sp.toString();
    return str ? `/shop?${str}` : "/shop";
  }

  function syncUrl(href: string) {
    window.history.replaceState(null, "", href);
  }

  function pickCategory(slug: string | null) {
    setCategory(slug);
    setPage(1);
    syncUrl(hrefFor({ category: slug, page: 1 }));
  }

  function changeQuery(value: string) {
    setQ(value);
    setPage(1);
    syncUrl(hrefFor({ q: value, page: 1 }));
  }

  function changeSort(value: Sort) {
    setSort(value);
    setPage(1);
    syncUrl(hrefFor({ sort: value, page: 1 }));
  }

  function goToPage(next: number) {
    setPage(next);
    syncUrl(hrefFor({ page: next }));
    document.getElementById("designs")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  const showCovers = !category && !needle && paged.page === 1;
  const activeName = categories.find((c) => c.slug === category)?.name;
  const empty = paged.total === 0;
  const from = (paged.page - 1) * pageSize + 1;
  const to = Math.min(paged.page * pageSize, paged.total);

  const chips: { slug: string | null; label: string; href: string }[] = [
    { slug: null, label: "All", href: hrefFor({ category: null, page: 1 }) },
    ...categories.map((c) => ({ slug: c.slug, label: c.name, href: hrefFor({ category: c.slug, page: 1 }) })),
  ];

  return (
    <>
      <form action="/shop" role="search" className="mb-6 flex flex-wrap gap-3" onSubmit={(e) => e.preventDefault()}>
        {category && <input type="hidden" name="category" value={category} />}
        <label className="sr-only" htmlFor="shop-q">
          Search designs
        </label>
        <input
          id="shop-q"
          name="q"
          type="search"
          value={q}
          onChange={(e) => changeQuery(e.target.value)}
          maxLength={60}
          placeholder="Search designs, e.g. coffee, study"
          className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-5 text-base placeholder:text-muted"
        />
        <label className="sr-only" htmlFor="shop-sort">
          Sort by
        </label>
        <select
          id="shop-sort"
          name="sort"
          value={sort}
          onChange={(e) => changeSort(e.target.value as Sort)}
          className="min-h-11 rounded-full border border-line bg-surface px-4 text-base"
        >
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <noscript>
          <button className="btn press px-6">Search</button>
        </noscript>
      </form>

      <nav aria-label="Categories" className="flex flex-wrap gap-3">
        {chips.map((c) => {
          const active = c.slug === category;
          return (
            <a
              key={c.slug ?? "all"}
              href={c.href}
              aria-current={active ? "page" : undefined}
              onClick={(e) => {
                if (!plainClick(e)) return;
                e.preventDefault();
                pickCategory(c.slug);
              }}
              className={`${chip} ${active ? "border-fg" : "border-line bg-surface hover:bg-accent/40"}`}
            >
              {active && (
                <motion.span
                  layoutId="shop-chip"
                  aria-hidden="true"
                  className="absolute -inset-0.5 rounded-full border-2 border-fg bg-accent"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 34 }}
                />
              )}
              <span className="relative">{c.label}</span>
            </a>
          );
        })}
      </nav>

      <AnimatePresence initial={false}>
        {showCovers && (
          <motion.ul
            key="covers"
            className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-4"
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduce ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            style={{ overflow: "hidden" }}
          >
            {categories
              .filter((c) => covers[c.slug])
              .map((c, i) => (
                <li key={c.slug}>
                  <a
                    href={hrefFor({ category: c.slug, page: 1 })}
                    onClick={(e) => {
                      if (!plainClick(e)) return;
                      e.preventDefault();
                      pickCategory(c.slug);
                    }}
                    className="press flex h-full flex-col items-center rounded-[28px] border border-line bg-paper p-4 shadow-[var(--shadow-card)]"
                  >
                    <ProductImage src={covers[c.slug]} alt="" hint="shop/covers" rotate={i % 2 ? 4 : -4} sizes="240px" className="w-full" />
                    <span className="mt-3 font-semibold">{c.name}</span>
                  </a>
                </li>
              ))}
          </motion.ul>
        )}
      </AnimatePresence>

      <div id="designs" className="scroll-mt-24">
        {empty ? (
          <EmptyState image={emptyImage}>
            {needle ? (
              <>
                <p className="text-2xl font-bold">No magnets match “{q.trim()}”.</p>
                <p className="mt-2 max-w-sm text-muted">Try a shorter word, or browse everything.</p>
                <button
                  type="button"
                  className="btn press mt-6"
                  onClick={() => {
                    setQ("");
                    setCategory(null);
                    setPage(1);
                    syncUrl("/shop");
                  }}
                >
                  Clear search
                </button>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold">{activeName ? `${activeName} is still being designed.` : "No designs yet."}</p>
                <p className="mt-2 max-w-sm text-muted">Check back soon, or make your own in the meantime.</p>
                <button type="button" className="btn press mt-6" onClick={() => pickCategory(null)}>
                  See all designs
                </button>
              </>
            )}
          </EmptyState>
        ) : (
          <>
            <ul className="relative mt-12 grid scroll-mt-24 grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {paged.items.map((cell) =>
                  cell === "custom" ? (
                    <motion.li
                      key="custom"
                      className="col-span-2"
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduce ? undefined : { opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    >
                      <CustomMagnetCard price={prices.custom} />
                    </motion.li>
                  ) : (
                    <ProductCard key={cell.slug} product={cell} price={prices.basic} animated />
                  ),
                )}
              </AnimatePresence>
            </ul>

            {paged.pages > 1 && (
              <nav aria-label="Pagination" className="mt-14 flex flex-col items-center gap-3">
                <ul className="flex flex-wrap items-center justify-center gap-2">
                  <li>
                    <PageLink href={hrefFor({ page: paged.page - 1 })} disabled={paged.page <= 1} onGo={() => goToPage(paged.page - 1)} rel="prev">
                      ‹ Prev
                    </PageLink>
                  </li>
                  {pageItems(paged.page, paged.pages).map((item, i) =>
                    item === "gap" ? (
                      <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted">
                        …
                      </li>
                    ) : (
                      <li key={item}>
                        <PageLink
                          href={hrefFor({ page: item })}
                          current={item === paged.page}
                          label={`Page ${item}`}
                          onGo={() => goToPage(item)}
                        >
                          {item}
                        </PageLink>
                      </li>
                    ),
                  )}
                  <li>
                    <PageLink href={hrefFor({ page: paged.page + 1 })} disabled={paged.page >= paged.pages} onGo={() => goToPage(paged.page + 1)} rel="next">
                      Next ›
                    </PageLink>
                  </li>
                </ul>
                <p className="text-sm text-muted">
                  Showing {from}–{to} of {paged.total}
                </p>
              </nav>
            )}
          </>
        )}
      </div>
    </>
  );
}

function PageLink({
  href,
  children,
  onGo,
  disabled,
  current,
  label,
  rel,
}: {
  href: string;
  children: ReactNode;
  onGo: () => void;
  disabled?: boolean;
  current?: boolean;
  label?: string;
  rel?: string;
}) {
  if (disabled) {
    return (
      <span aria-disabled="true" className={`${pageBtn} border-line bg-paper text-muted`}>
        {children}
      </span>
    );
  }
  return (
    <a
      href={href}
      rel={rel}
      aria-label={label}
      aria-current={current ? "page" : undefined}
      onClick={(e) => {
        if (!plainClick(e)) return;
        e.preventDefault();
        onGo();
      }}
      className={`${pageBtn} ${current ? "border-fg bg-accent" : "border-line bg-surface hover:bg-accent/50"}`}
    >
      {children}
    </a>
  );
}

function EmptyState({ children, image }: { children: ReactNode; image: string | null }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <motion.div
        initial={reduce ? false : { scale: 0.6, rotate: -14, opacity: 0 }}
        animate={{ scale: 1, rotate: -3, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 15 }}
      >
        <ProductImage src={image} alt="" hint="shared (name it empty-search)" className="mb-6 w-44" />
      </motion.div>
      {children}
    </div>
  );
}
