import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { CollectionId } from "@/data/catalog-types";
import { cakes, collections, getProduct, getProductsByCollection } from "@/data/products";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { cn } from "@/components/ui/cn";
import { collectionThemes } from "@/components/product/collection-theme";
import { ProductGrid } from "@/components/product/product-grid";

export const metadata: Metadata = {
  title: "Our Products: Signature Cakes, Mehman Nawazi & Mr. Cookie",
  description:
    "Explore MBA CAKE WALE Signature Cakes, MEHMAN NAWAZI cookies & namkeens and MR. COOKIE premium cookies. Order online in Jaunpur.",
  alternates: { canonical: "/products" },
  openGraph: { url: "/products" },
};

const featuredCakeSlugs = ["rasmalai-cake", "royal-gold-designer", "nano-cake-for-couples", "kids-mini-pastry-box"];

function CollectionSection({ id }: { id: CollectionId }) {
  const collection = collections.find((item) => item.id === id)!;
  const theme = collectionThemes[id];
  const dark = theme.cardTone === "dark";
  const items =
    id === "signature-cakes"
      ? featuredCakeSlugs.map((slug) => getProduct(slug)).filter((p) => p !== undefined)
      : getProductsByCollection(id);

  return (
    <section id={id} className={cn(theme.surface, "py-20 sm:py-24")} aria-labelledby={`${id}-heading`}>
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className={cn("text-xs font-bold tracking-[0.28em] uppercase", theme.eyebrow)}>{collection.eyebrow}</p>
            <h2 id={`${id}-heading`} className={cn("mt-4 text-4xl leading-tight font-medium sm:text-5xl", theme.title)}>
              {id === "signature-cakes" ? (
                <>
                  MBA CAKE WALE <span className="italic">Signature Cakes</span>
                </>
              ) : (
                collection.name
              )}
            </h2>
            {theme.native && (
              <p lang="hi" className="mt-2 text-lg font-semibold text-orange-600">
                {theme.native}
              </p>
            )}
            <p className={cn("mt-3 font-display text-xl italic", dark ? "text-cream-100" : "text-cocoa-800")}>
              {collection.tagline}
            </p>
            <p className={cn("mt-3 leading-relaxed", theme.text)}>{collection.description}</p>
          </div>
          {id === "signature-cakes" && (
            <ButtonLink href="/cakes" className="shrink-0">
              Browse all {cakes.length} cakes <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          )}
        </div>
        <ProductGrid
          products={items}
          // Signature Cakes shows a few favourites here; the Cakes page lists them all.
          addedFrom={id === "signature-cakes" ? undefined : { collection: id }}
          tone={theme.cardTone}
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        />
      </Container>
    </section>
  );
}

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our Products"
        crumbs={[{ label: "Products" }]}
        title={
          <>
            Cakes, cookies & namkeens, <span className="text-gold-600 italic">made with love</span>
          </>
        }
        description="Three collections, each with its own character and the same promise of freshness and taste."
      >
        <ul className="mt-8 flex flex-wrap gap-3">
          {collections.map((collection) => (
            <li key={collection.id}>
              <Link
                href={`#${collection.id}`}
                className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-cocoa-800 ring-1 ring-gold-200 transition hover:ring-gold-400"
              >
                {collection.id === "signature-cakes" ? "Signature Cakes" : collection.name}
              </Link>
            </li>
          ))}
        </ul>
      </PageHeader>

      <CollectionSection id="signature-cakes" />
      <CollectionSection id="mehman-nawazi" />
      <CollectionSection id="mr-cookie" />

      <div className="bg-cream-50 py-8">
        <Container>
          <p className="text-center text-xs text-cocoa-500">
            {siteConfig.priceNote} {siteConfig.imageNote}
          </p>
        </Container>
      </div>
    </>
  );
}
