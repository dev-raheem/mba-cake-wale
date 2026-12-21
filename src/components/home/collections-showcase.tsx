import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { collections, getProduct } from "@/data/products";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/components/ui/cn";
import { collectionThemes } from "@/components/product/collection-theme";
import { LiveProductMedia } from "@/components/product/live-product-media";

export function CollectionsShowcase() {
  return (
    <section className="bg-cream-100 py-20 sm:py-24" aria-labelledby="collections-heading">
      <Container>
        <SectionHeading
          eyebrow="Our Collections"
          title={<span id="collections-heading">Three collections, one sweet promise</span>}
          description="Celebration cakes from MBA CAKE WALE, everyday cookies & namkeens from Mehman Nawazi, and premium indulgence from Mr. Cookie."
        />
        <ul className="mt-14 grid gap-6 lg:grid-cols-3">
          {collections.map((collection) => {
            const theme = collectionThemes[collection.id];
            const featured = getProduct(theme.featuredSlug);
            const dark = theme.cardTone === "dark";
            return (
              <li key={collection.id}>
                <Link
                  href={collection.href}
                  className={cn(
                    "group flex h-full flex-col overflow-hidden rounded-[2rem] ring-1 transition duration-500 hover:-translate-y-1 hover:shadow-lift md:flex-row md:items-center lg:flex-col lg:items-stretch",
                    theme.surface,
                    theme.ring,
                  )}
                >
                  <div className="relative m-3 aspect-[4/3] shrink-0 overflow-hidden rounded-[1.5rem] md:w-[46%] lg:w-auto">
                    {featured && (
                      <LiveProductMedia
                        product={featured}
                        decorative
                        sizes="(min-width: 1024px) 400px, 92vw"
                        className="transition duration-700 group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col px-7 pt-4 pb-8 md:py-6 md:pl-4 lg:px-7 lg:pt-4 lg:pb-8">
                    <p className={cn("text-xs font-bold tracking-[0.26em] uppercase", theme.eyebrow)}>
                      {collection.eyebrow}
                    </p>
                    <h3 className={cn("mt-3 text-2xl leading-tight font-medium sm:text-[1.7rem]", theme.title)}>
                      {collection.id === "signature-cakes" ? (
                        <>
                          MBA CAKE WALE <span className="block italic">Signature Cakes</span>
                        </>
                      ) : (
                        <>
                          {collection.name}
                          {theme.native && (
                            <span lang="hi" className="mt-1 block font-sans text-base font-semibold text-orange-600">
                              {theme.native}
                            </span>
                          )}
                        </>
                      )}
                    </h3>
                    <p className={cn("mt-2 font-display text-lg italic", dark ? "text-cream-100" : "text-cocoa-800")}>
                      {collection.tagline}
                    </p>
                    <p className={cn("mt-3 text-sm leading-relaxed", theme.text)}>{collection.description}</p>
                    <span
                      className={cn(
                        "mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold",
                        dark ? "text-gold-300" : theme.cardTone === "warm" ? "text-orange-700" : "text-cocoa-900",
                      )}
                    >
                      Explore the collection
                      <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
