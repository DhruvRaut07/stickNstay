"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { Magnet } from "@/components/Magnet";
import { ProductImage } from "@/components/ProductImage";
import type { Product } from "@/lib/catalog";
import { LimitNotice } from "@/components/LimitNotice";
import { QuantityInput } from "@/components/QuantityInput";
import { useCart } from "@/lib/use-cart";

export type CartProduct = Pick<Product, "slug" | "name" | "artBg" | "artText" | "artTilt" | "imageUrl">;

/** Cart contents. Reads the browser cart and matches it against the catalog passed from the server. */
export function CartView({ catalog, price, emptyImage }: { catalog: readonly CartProduct[]; price: number; emptyImage: string | null }) {
  const { ready, items, count, setQuantity, remove, limit } = useCart();
  const bySlug = new Map(catalog.map((p) => [p.slug, p]));
  const total = items.reduce((sum, item) => sum + (bySlug.has(item.slug) ? item.qty * price : 0), 0);
  const hasUnavailable = items.some((item) => !bySlug.has(item.slug));

  const reduce = useReducedMotion();

  if (!ready) {
    return (
      <div role="status" aria-busy="true" className="mt-8 space-y-4">
        <span className="sr-only">Loading your cart</span>
        {[0, 1].map((i) => (
          <div key={i} aria-hidden="true" className="flex items-center gap-4 rounded-[28px] border border-line bg-surface p-4">
            <div className="peel aspect-square w-20 shrink-0 rounded-2xl" style={{ animationDelay: `${i * 120}ms` }} />
            <div className="flex-1 space-y-2">
              <div className="bone h-4 w-1/2" />
              <div className="bone h-3 w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <motion.div
          initial={reduce ? false : { scale: 0.6, rotate: -16, opacity: 0 }}
          animate={{ scale: 1, rotate: -3, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 15 }}
        >
          <ProductImage src={emptyImage} alt="" hint="shared (name it empty-cart)" className="mb-6 w-48" />
        </motion.div>
        <p className="text-2xl font-bold">Nothing stuck here yet.</p>
        <p className="mt-2 max-w-sm text-muted">
          Your cart is empty. Add up to {limit} magnets and they&apos;ll land here, ready for your fridge.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn press">
            Browse the shop
          </Link>
          <Link href="/order?variant=custom" className="btn btn-ghost press">
            Personalize yours
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <ul className="space-y-4">
        {items.map((item) => {
          const product = bySlug.get(item.slug);
          return (
            <li
              key={item.slug}
              className="flex items-center gap-4 rounded-[28px] border border-line bg-surface p-4 shadow-[var(--shadow-card)]"
            >
              <div className="w-20 shrink-0">
                {product ? (
                  <Magnet
                    tilt="0deg"
                    bg={product.artBg}
                    text={product.artText}
                    imageUrl={product.imageUrl}
                    sizes="80px"
                    label={`${product.name} magnet design`}
                  />
                ) : (
                  <div className="aspect-[5/7] rounded-2xl border border-dashed border-line" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{product ? product.name : "No longer available"}</p>
                {product && <p className="text-sm text-muted">₹{price} each</p>}
                <button
                  type="button"
                  onClick={() => remove(item.slug)}
                  className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-link hover:underline"
                >
                  Remove
                </button>
              </div>
              {product && (
                <div className="text-right">
                  <QuantityInput
                    id={`qty-${item.slug}`}
                    label={`quantity for ${product.name}`}
                    value={item.qty}
                    max={item.qty + (limit - count)}
                    onChange={(n) => setQuantity(item.slug, n)}
                  />
                  <p className="mt-2 font-semibold">₹{item.qty * price}</p>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {hasUnavailable && (
        <p role="alert" className="mt-4 rounded-2xl bg-magnet/10 p-4 text-sm font-medium text-link">
          Some designs are no longer available. Remove them to continue.
        </p>
      )}

      {count >= limit && <LimitNotice limit={limit} className="mt-6" />}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <div>
          <p className="text-sm text-muted">
            {count} of {limit} magnets · cash on delivery
          </p>
          <p className="text-3xl font-bold tracking-tight">₹{total}</p>
        </div>
        {hasUnavailable ? (
          <span className="btn opacity-50" aria-disabled="true">
            Checkout
          </span>
        ) : (
          <Link href="/checkout" className="btn press px-8">
            Checkout
          </Link>
        )}
      </div>
    </div>
  );
}
