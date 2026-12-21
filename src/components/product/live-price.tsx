"use client";

import type { ProductVariant } from "@/data/catalog-types";
import { formatPrice } from "@/lib/format";
import { useLivePrices } from "@/lib/live-config";
import { unitPrice } from "@/lib/pricing";

/**
 * A product's lowest price. The page is built with the catalogue price; in
 * the browser it switches to the admin's price if that has been changed.
 */
export function StartingPrice({ slug, variants }: { slug: string; variants: readonly ProductVariant[] }) {
  const prices = useLivePrices();
  return <>{formatPrice(Math.min(...variants.map((variant) => unitPrice(prices, slug, variant))))}</>;
}
