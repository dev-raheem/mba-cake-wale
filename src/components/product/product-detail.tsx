"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BadgePercent, Camera, ChevronRight, MessageCircle, Store, Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { Product } from "@/data/catalog-types";
import { pickupOutletShortName } from "@/data/outlets";
import { getCategory, getCollection } from "@/data/products";
import { useLiveProduct } from "@/lib/live-config";
import { SMALL_CAKES_LABEL, isSmallCake } from "@/lib/pricing";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { AddToCart } from "./add-to-cart";
import { StartingPrice } from "./live-price";
import { ProductMedia } from "./product-media";

/**
 * The top of a product page: photo, name, price and "Add to cart". Shows
 * the admin's changes once they are known; `setTitle` also updates the tab
 * title (for products added on the admin page, whose page is built in the
 * browser).
 */
export function ProductDetail({ product: base, setTitle = false }: { product: Product; setTitle?: boolean }) {
  const product = useLiveProduct(base);
  const category = getCategory(product.category);
  const collection = getCollection(product.collection);
  const isCake = product.collection === "signature-cakes";
  const small = isSmallCake(product.category);

  useEffect(() => {
    if (!setTitle) return;
    // Next.js writes the page's own title ("Product") into <head> just after
    // it starts, so keep putting the product's name back while this is shown.
    const wanted = `${product.name} | ${siteConfig.name}`;
    const apply = () => {
      if (document.title !== wanted) document.title = wanted;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [setTitle, product.name]);

  const crumbs = [
    { label: "Home", href: "/" },
    isCake ? { label: "Cakes", href: "/cakes" } : { label: "Products", href: "/products" },
    isCake
      ? { label: category.name, href: `/cakes?category=${category.id}` }
      : { label: collection.name, href: collection.href },
  ];

  const promises = small
    ? [
        { icon: BadgePercent, text: `No discounts or promo codes on ${SMALL_CAKES_LABEL}` },
        { icon: Store, text: `Buy at our outlets, or order online and pick up from our ${pickupOutletShortName} outlet` },
        { icon: Truck, text: `Home delivery with a delivery charge (no free delivery on ${SMALL_CAKES_LABEL})` },
        { icon: MessageCircle, text: "Order and final amount confirmed by our team on WhatsApp" },
      ]
    : [
        { icon: Truck, text: siteConfig.delivery.shortLabel.replace("*", " (T&C apply)") },
        { icon: Store, text: `Pickup from our ${pickupOutletShortName} outlet in Jaunpur` },
        { icon: MessageCircle, text: "Order and final amount confirmed by our team on WhatsApp" },
      ];

  return (
    <div className="bg-paper border-b border-gold-200/50">
      <Container className="py-10 sm:py-14">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-cocoa-500">
            {crumbs.map((crumb) => (
              <li key={crumb.label} className="flex items-center gap-1.5">
                <Link href={crumb.href} className="hover:text-gold-700">
                  {crumb.label}
                </Link>
                <ChevronRight className="size-3.5 text-gold-500" aria-hidden="true" />
              </li>
            ))}
            <li aria-current="page" className="text-cocoa-800">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-gold-200/70">
              <ProductMedia product={product} eager sizes="(min-width: 1024px) 600px, 92vw" />
              {product.bestseller && (
                <span className="absolute top-4 left-4 rounded-full bg-cocoa-900/90 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.18em] text-gold-300 uppercase">
                  Bestseller
                </span>
              )}
            </div>
            <p className="mt-3 text-center text-xs text-cocoa-500">{siteConfig.imageNote}</p>
          </div>

          <div>
            <p className="text-xs font-bold tracking-[0.24em] text-gold-700 uppercase">
              {category.name} · {collection.id === "signature-cakes" ? "Signature Cakes" : collection.name}
            </p>
            <h1 className="mt-3 text-4xl leading-tight font-medium sm:text-5xl">{product.name}</h1>
            <p className="mt-4 text-2xl font-bold text-cocoa-900">
              {product.variants.length > 1 && <span className="mr-1 text-base font-semibold text-cocoa-500">From</span>}
              <StartingPrice slug={product.slug} variants={product.variants} />
            </p>
            {product.details && <p className="mt-5 text-base leading-relaxed text-cocoa-600 sm:text-lg">{product.details}</p>}

            {small && (
              <p className="mt-5 flex items-start gap-3 rounded-2xl bg-orange-50 p-4 text-sm text-orange-900 ring-1 ring-orange-200">
                <BadgePercent className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-bold">{SMALL_CAKES_LABEL}:</span> no discounts or promo codes, and no free home delivery. Buy
                  them at our outlet, or get them delivered for a delivery charge.
                </span>
              </p>
            )}

            {product.needsPhoto && !product.hidden && (
              <p className="mt-5 flex items-start gap-3 rounded-2xl bg-orange-50 p-4 text-sm text-orange-800 ring-1 ring-orange-200">
                <Camera className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                After sending your order on WhatsApp, share the photo you want printed in the same chat.
              </p>
            )}

            <div className="mt-8">
              {product.hidden ? (
                <div className="rounded-2xl bg-cream-100 p-5 ring-1 ring-gold-200/70" role="status">
                  <p className="font-bold text-cocoa-900">Not available online right now</p>
                  <p className="mt-1 text-sm text-cocoa-600">Please see our other cakes and treats, or ask us about it on WhatsApp.</p>
                  <ButtonLink href={isCake ? "/cakes" : "/products"} size="sm" className="mt-4">
                    {isCake ? "See all cakes" : "See all products"}
                  </ButtonLink>
                </div>
              ) : (
                <AddToCart key={product.slug} product={product} />
              )}
            </div>

            <ul className="mt-8 space-y-3 border-t border-gold-200/70 pt-6">
              {promises.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 text-sm text-cocoa-700">
                  <Icon className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
                  {text}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-cocoa-500">{siteConfig.priceNote}</p>
          </div>
        </div>
      </Container>
    </div>
  );
}
