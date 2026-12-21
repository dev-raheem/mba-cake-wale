import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { getCategory, getProduct, products, startingPrice } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { jsonLdScript, productJsonLd } from "@/lib/seo";
import { Container } from "@/components/ui/container";
import { ProductDetail } from "@/components/product/product-detail";
import { ProductGrid } from "@/components/product/product-grid";

/** Only known products exist; any other slug is a 404 (required for static export). */
export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product not found" };
  const title = `${product.name} – ${getCategory(product.category).name}`;
  const description = `${product.description} Order ${product.name} online from ${siteConfig.name}, Jaunpur. From ${formatPrice(startingPrice(product))}.`;
  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      url: `/products/${product.slug}`,
      title: `${product.name} | ${siteConfig.name}`,
      description,
      ...(product.image ? { images: [{ url: product.image, alt: product.name }] } : {}),
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const related = products
    .filter((item) => item.slug !== product.slug && item.category === product.category)
    .concat(products.filter((item) => item.slug !== product.slug && item.collection === product.collection && item.category !== product.category))
    .slice(0, 6);

  return (
    <>
      <ProductDetail product={product} />

      <section className="bg-cream-50 py-16 sm:py-20" aria-labelledby="related-heading">
        <Container>
          <h2 id="related-heading" className="text-3xl font-medium">
            You may also like
          </h2>
          <ProductGrid products={related} limit={4} className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" />
        </Container>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(productJsonLd(product)) }} />
    </>
  );
}
