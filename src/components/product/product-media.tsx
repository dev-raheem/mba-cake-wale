import Image from "next/image";
import type { Product } from "@/data/catalog-types";
import { cn } from "@/components/ui/cn";
import { ProductArt } from "./product-art";

interface ProductMediaProps {
  product: Product;
  sizes: string;
  className?: string;
  /** Use for the main image above the fold (e.g. product page). */
  eager?: boolean;
  decorative?: boolean;
}

/** Shows the real product photo when available, otherwise the illustration. */
export function ProductMedia({ product, sizes, className, eager = false, decorative = false }: ProductMediaProps) {
  if (product.image) {
    return (
      <Image
        src={product.image}
        alt={decorative ? "" : product.name}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        className={cn("object-cover", className)}
      />
    );
  }
  return (
    <ProductArt
      spec={product.art}
      seed={product.slug}
      title={decorative ? undefined : `Illustration of ${product.name}`}
      className={cn("h-full w-full", className)}
    />
  );
}
