import type { MetadataRoute } from "next";
import { products } from "@/data/products";
import { absoluteUrl } from "@/lib/seo";

/** Generated once at build time (static export). */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/cakes", priority: 0.9 },
    { path: "/products", priority: 0.9 },
    { path: "/our-story", priority: 0.7 },
    { path: "/outlets", priority: 0.8 },
    { path: "/contact", priority: 0.7 },
  ];
  return [
    ...pages.map(({ path, priority }) => ({ url: absoluteUrl(path), changeFrequency: "weekly" as const, priority })),
    ...products.map((product) => ({
      url: absoluteUrl(`/products/${product.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
