"use client";

import { useMemo, type ReactNode } from "react";
import type { CategoryId, CollectionId, Product } from "@/data/catalog-types";
import { getCategory } from "@/data/products";
import { addedToProduct } from "@/lib/catalog";
import { useCatalogChanges } from "@/lib/live-config";
import { ProductCard } from "./product-card";

interface ProductGridProps {
  /** Catalogue products, as built into the page. */
  products: Product[];
  /** Also list products added on the admin page in this category or collection. */
  addedFrom?: { category?: CategoryId; collection?: CollectionId };
  /** Leave this product out (the one the page is about). */
  exclude?: string;
  limit?: number;
  tone?: "light" | "dark" | "warm";
  className?: string;
  itemClassName?: string;
  /** Shown when every product here is hidden. */
  empty?: ReactNode;
}

/**
 * A list of product cards that follows the admin page: hidden products drop
 * out and new products join, once the live menu is known.
 */
export function ProductGrid({ products, addedFrom, exclude, limit, tone, className, itemClassName, empty }: ProductGridProps) {
  const changes = useCatalogChanges();
  const list = useMemo(() => {
    const shown = products.filter((product) => product.slug !== exclude && !changes?.edits[product.slug]?.hidden);
    if (addedFrom && changes) {
      for (const item of changes.added) {
        if (item.hidden || item.slug === exclude) continue;
        if (addedFrom.category && item.category !== addedFrom.category) continue;
        if (addedFrom.collection && getCategory(item.category).collection !== addedFrom.collection) continue;
        shown.push(addedToProduct(item));
      }
    }
    return limit ? shown.slice(0, limit) : shown;
  }, [products, addedFrom, exclude, limit, changes]);

  if (list.length === 0) return empty ? <>{empty}</> : null;
  return (
    <ul className={className}>
      {list.map((product) => (
        <li key={product.slug} className={itemClassName}>
          <ProductCard product={product} tone={tone} />
        </li>
      ))}
    </ul>
  );
}
