import type { Metadata } from "next";
import { Suspense } from "react";
import { BadgePercent, Info } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cakeCategoryIds, getCategory, getProductsByCategory } from "@/data/products";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { ProductGrid } from "@/components/product/product-grid";
import { CategoryFilter, CategoryFilterFallback } from "@/components/product/category-filter";

export const metadata: Metadata = {
  title: "Cakes in Jaunpur: Birthday, Anniversary, Designer & Mithai Cakes",
  description:
    "Order birthday, anniversary, chocolate, designer, photo and Mithai Cakes, plus Mini Cakes, Nano Cakes and Mini Pastries from MBA CAKE WALE, Jaunpur.",
  alternates: { canonical: "/cakes" },
  openGraph: { url: "/cakes" },
};

export default function CakesPage() {
  const categories = cakeCategoryIds.map((id) => getCategory(id));
  const chipData = categories.map(({ id, name }) => ({ id, name }));

  return (
    <>
      <PageHeader
        eyebrow="MBA CAKE WALE Signature Cakes"
        crumbs={[{ label: "Cakes" }]}
        title={
          <>
            Cakes for every <span className="text-gold-600 italic">celebration</span>
          </>
        }
        description="Choose a cake, pick the weight, add your message and send your order on WhatsApp. Our team confirms every order personally."
      />

      <div className="sticky top-[72px] z-30 border-b border-gold-200/60 bg-cream-50/95 backdrop-blur lg:top-20">
        <Container>
          <Suspense fallback={<CategoryFilterFallback categories={chipData} />}>
            <CategoryFilter categories={chipData} />
          </Suspense>
        </Container>
      </div>

      <div id="cake-catalog" className="bg-cream-50 pt-12 pb-20 sm:pb-24">
        <Container>
          {categories.map((category) => {
            const items = getProductsByCategory(category.id);
            if (items.length === 0) return null;
            return (
              <section
                key={category.id}
                id={category.id}
                data-category={category.id}
                className="mb-16 last:mb-0"
                aria-labelledby={`${category.id}-heading`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-gold-200/70 pb-4">
                  <h2 id={`${category.id}-heading`} className="text-3xl font-medium">
                    {category.name}
                  </h2>
                  <p className="text-sm text-cocoa-500">{category.short}</p>
                </div>
                {category.note && (
                  <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-orange-800 ring-1 ring-orange-200">
                    <BadgePercent className="size-3.5 shrink-0" aria-hidden="true" />
                    {category.note}
                  </p>
                )}
                <ProductGrid
                  products={items}
                  addedFrom={{ category: category.id }}
                  className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  empty={<p className="mt-8 text-sm text-cocoa-500">New {category.name.toLowerCase()} coming soon.</p>}
                />
              </section>
            );
          })}
          <p className="mx-auto mt-4 flex max-w-3xl items-start justify-center gap-2 text-center text-xs text-cocoa-500">
            <Info className="size-4 shrink-0 text-gold-600" aria-hidden="true" />
            {siteConfig.priceNote} {siteConfig.imageNote}
          </p>
        </Container>
      </div>
    </>
  );
}
