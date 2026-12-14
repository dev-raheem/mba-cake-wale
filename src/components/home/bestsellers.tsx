import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { bestsellers } from "@/data/products";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductCard } from "@/components/product/product-card";

export function Bestsellers() {
  return (
    <section id="bestsellers" className="bg-cream-50 py-20 sm:py-24" aria-labelledby="bestsellers-heading">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="Loved in Jaunpur"
            title={<span id="bestsellers-heading">Our Bestsellers</span>}
            description="Birthday favourites, mithai cakes, nano cakes for two and treats for little ones, all baked to order."
          />
          <ButtonLink href="/cakes" variant="outline" className="shrink-0">
            View all cakes <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {bestsellers.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-xs text-cocoa-500">{siteConfig.priceNote}</p>
      </Container>
    </section>
  );
}
