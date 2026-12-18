import Image from "next/image";
import Link from "next/link";
import { cakeCategoryIds, getCategory, getProductsByCategory } from "@/data/products";
import type { CategoryId } from "@/data/catalog-types";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductArt } from "@/components/product/product-art";
import { cn } from "@/components/ui/cn";
import { CategoryMarquee } from "./category-marquee";

/**
 * One category bubble. `copy` is the second, look-alike set that lets the
 * moving strip on phones loop without a seam: it stays out of screen readers
 * and the Tab order, and is only shown while the strip is moving.
 */
function CategoryItem({ id, copy = false }: { id: CategoryId; copy?: boolean }) {
  const category = getCategory(id);
  const photo = getProductsByCategory(id).find((product) => product.image)?.image;
  return (
    <li
      data-copy={copy ? "" : undefined}
      aria-hidden={copy || undefined}
      className={cn(
        "w-28 shrink-0 snap-start sm:w-auto",
        copy && "hidden max-sm:group-data-[marquee=on]/strip:block",
      )}
    >
      <Link
        href={`/cakes?category=${id}`}
        tabIndex={copy ? -1 : undefined}
        className="group flex flex-col items-center text-center"
      >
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
              instance={copy ? "copy" : undefined}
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
}

export function CategoryStrip() {
  return (
    <section className="bg-cream-100 pb-16 sm:pb-20" aria-labelledby="categories-heading">
      <Container>
        <div className="rounded-[2rem] bg-white px-4 py-10 shadow-soft ring-1 ring-gold-200/50 sm:px-8 lg:px-10">
          <SectionHeading
            eyebrow="Shop by Category"
            title={<span id="categories-heading">What are we celebrating today?</span>}
          />
          <CategoryMarquee
            label="Cake categories"
            className="-mx-4 mt-10 sm:mx-0"
            trackClassName="flex w-max gap-4 px-4 pt-1.5 pb-2 sm:grid sm:w-auto sm:grid-cols-3 sm:gap-6 sm:px-0 sm:pt-0 md:grid-cols-5 lg:grid-cols-9 lg:gap-4"
          >
            {cakeCategoryIds.map((id) => (
              <CategoryItem key={id} id={id} />
            ))}
            {cakeCategoryIds.map((id) => (
              <CategoryItem key={`${id}-copy`} id={id} copy />
            ))}
          </CategoryMarquee>
        </div>
      </Container>
    </section>
  );
}
