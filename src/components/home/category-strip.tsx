import Image from "next/image";
import Link from "next/link";
import { cakeCategoryIds, getCategory, getProductsByCategory } from "@/data/products";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductArt } from "@/components/product/product-art";

export function CategoryStrip() {
  return (
    <section className="bg-cream-100 pb-16 sm:pb-20" aria-labelledby="categories-heading">
      <Container>
        <div className="rounded-[2rem] bg-white px-4 py-10 shadow-soft ring-1 ring-gold-200/50 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow="Shop by Category"
            title={<span id="categories-heading">What are we celebrating today?</span>}
          />
          <ul className="no-scrollbar -mx-4 mt-10 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 md:grid-cols-5 lg:grid-cols-9 lg:gap-4">
            {cakeCategoryIds.map((id) => {
              const category = getCategory(id);
              const photo = getProductsByCategory(id).find((product) => product.image)?.image;
              return (
                <li key={id} className="w-28 shrink-0 snap-start sm:w-auto">
                  <Link href={`/cakes?category=${id}`} className="group flex flex-col items-center text-center">
                    <span className="relative block aspect-square w-full overflow-hidden rounded-full ring-1 ring-gold-200 ring-offset-4 ring-offset-white transition duration-500 group-hover:ring-2 group-hover:ring-gold-400">
                      {photo ? (
                        <Image
                          src={photo}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 120px, 112px"
                          className="object-cover transition duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <ProductArt
                          spec={category.art}
                          seed={`category-${id}`}
                          fit="slice"
                          className="h-full w-full scale-[1.35] transition duration-700 group-hover:scale-[1.45]"
                        />
                      )}
                    </span>
                    <span className="mt-4 text-sm leading-tight font-bold text-cocoa-900 group-hover:text-gold-700">
                      {category.name}
                    </span>
                    <span className="mt-1 hidden text-xs leading-snug text-cocoa-500 sm:block">{category.short}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
