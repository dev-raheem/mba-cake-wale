"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { SearchX } from "lucide-react";
import { getProductsByCategory } from "@/data/products";
import { findLiveProduct } from "@/lib/catalog";
import { reloadLiveConfig, useCatalogChanges, useLiveConfigSettled } from "@/lib/live-config";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ProductDetail } from "./product-detail";
import { ProductGrid } from "./product-grid";

const noopSubscribe = () => () => {};

/** "/products/rose-cake" → "rose-cake". */
function slugFromAddress(): string | null {
  const match = /^\/products\/([^/]+)\/?$/.exec(window.location.pathname);
  return match ? decodeURIComponent(match[1] ?? "") : null;
}

function Skeleton() {
  return (
    <div className="bg-paper border-b border-gold-200/50" aria-hidden="true">
      <Container className="grid animate-pulse gap-10 py-10 sm:py-14 lg:grid-cols-2 lg:gap-14">
        <div className="mt-12 aspect-[4/3] rounded-[2rem] bg-white/70 ring-1 ring-gold-200/50" />
        <div className="mt-12 space-y-4">
          <div className="h-4 w-40 rounded-full bg-gold-200/50" />
          <div className="h-12 w-3/4 rounded-2xl bg-gold-200/50" />
          <div className="h-8 w-24 rounded-xl bg-gold-200/50" />
          <div className="h-24 rounded-2xl bg-white/70" />
        </div>
      </Container>
    </div>
  );
}

/** A product added on the admin page, shown from the live menu. */
export function AddedProductPage() {
  const slug = useSyncExternalStore(noopSubscribe, slugFromAddress, () => null);
  const changes = useCatalogChanges();
  const settled = useLiveConfigSettled();
  const product = slug ? findLiveProduct(changes, slug) : undefined;
  // Not in the menu we have: it may have been added moments ago, so ask the server once more.
  const [rechecked, setRechecked] = useState(false);
  const recheck = settled && !!slug && !product && !rechecked;
  useEffect(() => {
    if (!recheck) return;
    let cancelled = false;
    void reloadLiveConfig().then(() => {
      if (!cancelled) setRechecked(true);
    });
    return () => {
      cancelled = true;
    };
  }, [recheck]);

  if (!product) {
    // Still loading the menu (or reading the address): wait before saying it's missing.
    if (!settled || !rechecked) {
      return (
        <>
          <p className="sr-only" role="status">
            Loading…
          </p>
          <Skeleton />
        </>
      );
    }
    return (
      <Container className="py-24 text-center">
        <SearchX className="mx-auto size-12 text-gold-600" aria-hidden="true" />
        <h1 className="mt-5 text-3xl font-medium sm:text-4xl">We couldn&apos;t find this product</h1>
        <p className="mt-3 text-cocoa-600">It may have been removed. Have a look at our other cakes and treats.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/cakes">Browse cakes</ButtonLink>
          <ButtonLink href="/products" variant="outline">
            All products
          </ButtonLink>
        </div>
      </Container>
    );
  }

  return (
    <>
      <ProductDetail product={product} setTitle />
      <section className="bg-cream-50 py-16 sm:py-20" aria-labelledby="related-heading">
        <Container>
          <h2 id="related-heading" className="text-3xl font-medium">
            You may also like
          </h2>
          <ProductGrid
            products={getProductsByCategory(product.category)}
            addedFrom={{ category: product.category }}
            exclude={product.slug}
            limit={4}
            className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          />
        </Container>
      </section>
    </>
  );
}
