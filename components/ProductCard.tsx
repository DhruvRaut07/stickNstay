"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { AddToCartButton } from "./AddToCartButton";
import { Magnet } from "./Magnet";

/**
 * Shop grid tile: art, name, category, price and an add-to-cart button.
 * `animated` is for the filterable shop grid: the tile glides to its new spot when filters change and
 * pops in or out as it appears or leaves. Elsewhere it is a plain list item.
 */
export function ProductCard({ product, price, animated = false }: { product: Product; price: number; animated?: boolean }) {
  const reduce = useReducedMotion();
  const motionProps =
    animated && !reduce
      ? {
          layout: true,
          initial: { opacity: 0, scale: 0.9 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.95, transition: { duration: 0.12 } },
          transition: { type: "spring" as const, stiffness: 420, damping: 34 },
        }
      : {};
  const Item = animated ? motion.li : "li";

  return (
    <Item className="card flex flex-col p-3 transition-shadow hover:shadow-[0_18px_40px_-16px_rgba(75,47,214,0.35)]" data-fly-source {...motionProps}>
      <Link
        href={`/shop/${product.slug}`}
        aria-label={`${product.name}, ₹${price}`}
        tabIndex={-1}
        className="press block"
      >
        <Magnet
          tilt="0deg"
          bg={product.artBg}
          text={product.artText}
          imageUrl={product.imageUrl}
          label={`${product.name} magnet design`}
        />
      </Link>
      <div className="mt-4 flex-1 px-1">
        <p className="eyebrow !px-2.5 !py-0.5 !text-xs text-muted">{product.categoryName}</p>
        <h3 className="mt-2 text-base font-semibold leading-snug">
          <Link href={`/shop/${product.slug}`} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-[15px] text-muted">
          <span className="font-semibold text-fg">₹{price}</span> · 10 × 7 cm · <span className="text-[var(--pop-grape)]">COD</span>
        </p>
      </div>
      <div className="mt-3">
        <AddToCartButton slug={product.slug} name={product.name} />
      </div>
    </Item>
  );
}
