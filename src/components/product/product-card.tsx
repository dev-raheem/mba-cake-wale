"use client";

import Link from "next/link";
import type { Product } from "@/data/catalog-types";
import { getCategory } from "@/data/products";
import { useLiveProduct } from "@/lib/live-config";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { StartingPrice } from "./live-price";
import { ProductMedia } from "./product-media";

interface ProductCardProps {
  product: Product;
  tone?: "light" | "dark" | "warm";
  headingLevel?: "h2" | "h3";
}

/** A product card. Shows the admin's changes (name, description, photo, price) once they are known. */
export function ProductCard({ product: base, tone = "light", headingLevel: Heading = "h3" }: ProductCardProps) {
  const product = useLiveProduct(base);
  const href = `/products/${product.slug}`;
  // Products added on the admin page have no ready-made page data to prefetch.
  const prefetch = product.fromAdmin ? false : undefined;
  const category = getCategory(product.category);
  const multiple = product.variants.length > 1;
  const dark = tone === "dark";

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl ring-1 transition-all duration-500 hover:-translate-y-1",
        dark
          ? "bg-cocoa-800 ring-gold-500/20 hover:ring-gold-400/50 hover:shadow-[0_24px_48px_-20px_rgb(0_0_0/0.6)]"
          : tone === "warm"
            ? "bg-white ring-orange-200/70 shadow-soft hover:shadow-lift"
            : "bg-white ring-cocoa-900/5 shadow-soft hover:shadow-lift",
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <ProductMedia
          product={product}
          decorative
          sizes="(min-width: 1280px) 300px, (min-width: 640px) 45vw, 92vw"
          className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {product.bestseller && (
          <span className="absolute top-3 left-3 rounded-full bg-cocoa-900/90 px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-gold-300 uppercase backdrop-blur">
            Bestseller
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p
          className={cn(
            "text-[11px] font-bold tracking-[0.2em] uppercase",
            dark ? "text-gold-300" : tone === "warm" ? "text-orange-700" : "text-gold-700",
          )}
        >
          {category.name}
        </p>
        <Heading className={cn("mt-1.5 text-xl leading-snug font-medium", dark && "text-cream-50")}>
          <Link href={href} prefetch={prefetch} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {product.name}
          </Link>
        </Heading>
        <p className={cn("mt-2 line-clamp-2 text-sm leading-relaxed", dark ? "text-cream-200/75" : "text-cocoa-600")}>
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="leading-tight">
            <span className={cn("block text-[11px] font-semibold uppercase tracking-wider", dark ? "text-cream-200/60" : "text-cocoa-500")}>
              {multiple ? `From · ${product.variants[0].label}` : product.variants[0].label}
            </span>
            <span className={cn("text-lg font-bold", dark ? "text-gold-300" : "text-cocoa-900")}>
              <StartingPrice slug={product.slug} variants={product.variants} />
            </span>
          </p>
          <ButtonLink
            href={href}
            prefetch={prefetch}
            size="sm"
            variant={dark ? "gold" : "primary"}
            className="relative z-10"
            aria-label={`Order ${product.name}`}
          >
            Order Now
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
