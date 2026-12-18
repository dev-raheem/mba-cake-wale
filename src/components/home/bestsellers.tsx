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
            eyebrow="Our Famous Cakes"
            title={<span id="bestsellers-heading">Our Bestsellers</span>}
            description="Rasmalai, Kaju Katli and Gulab Jamun cakes, Choco Chiffon and Truffle Cake: the cakes MBA CAKE WALE is famous for."
          />
          <ButtonLink href="/cakes" variant="outline" className="shrink-0">
            View all cakes <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
        <ul className="mt-12 flex flex-wrap justify-center gap-6">
          {bestsellers.map((product) => (
            <li key={product.slug} className="w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-xs text-cocoa-500">{siteConfig.priceNote}</p>
      </Container>
    </section>
  );
}
