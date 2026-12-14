import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Camera, ChevronRight, MessageCircle, Store, Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { mainOutlets } from "@/data/outlets";
import { getCategory, getCollection, getProduct, products, startingPrice } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { jsonLdScript, productJsonLd } from "@/lib/seo";
import { Container } from "@/components/ui/container";
import { ProductMedia } from "@/components/product/product-media";
import { ProductCard } from "@/components/product/product-card";
import { AddToCart } from "@/components/product/add-to-cart";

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

  const category = getCategory(product.category);
  const collection = getCollection(product.collection);
  const isCake = product.collection === "signature-cakes";
  const related = products
    .filter((item) => item.slug !== product.slug && item.category === product.category)
    .concat(products.filter((item) => item.slug !== product.slug && item.collection === product.collection && item.category !== product.category))
    .slice(0, 4);

  const crumbs = [
    { label: "Home", href: "/" },
    isCake ? { label: "Cakes", href: "/cakes" } : { label: "Products", href: "/products" },
    isCake
      ? { label: category.name, href: `/cakes?category=${category.id}` }
      : { label: collection.name, href: collection.href },
  ];

  const promises = [
    { icon: Truck, text: siteConfig.delivery.shortLabel.replace("*", " (T&C apply)") },
    { icon: Store, text: `Pickup available from our ${mainOutlets.length} outlets in Jaunpur` },
    { icon: MessageCircle, text: "Order and final amount confirmed by our team on WhatsApp" },
  ];

  return (
    <>
      <div className="bg-paper border-b border-gold-200/50">
        <Container className="py-10 sm:py-14">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-cocoa-500">
              {crumbs.map((crumb) => (
                <li key={crumb.label} className="flex items-center gap-1.5">
                  <Link href={crumb.href} className="hover:text-gold-700">
                    {crumb.label}
                  </Link>
                  <ChevronRight className="size-3.5 text-gold-500" aria-hidden="true" />
                </li>
              ))}
              <li aria-current="page" className="text-cocoa-800">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-gold-200/70">
                <ProductMedia product={product} eager sizes="(min-width: 1024px) 600px, 92vw" />
                {product.bestseller && (
                  <span className="absolute top-4 left-4 rounded-full bg-cocoa-900/90 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.18em] text-gold-300 uppercase">
                    Bestseller
                  </span>
                )}
              </div>
              <p className="mt-3 text-center text-xs text-cocoa-500">{siteConfig.imageNote}</p>
            </div>

            <div>
              <p className="text-xs font-bold tracking-[0.24em] text-gold-700 uppercase">
                {category.name} · {collection.id === "signature-cakes" ? "Signature Cakes" : collection.name}
              </p>
              <h1 className="mt-3 text-4xl leading-tight font-medium sm:text-5xl">{product.name}</h1>
              <p className="mt-4 text-2xl font-bold text-cocoa-900">
                {product.variants.length > 1 && <span className="mr-1 text-base font-semibold text-cocoa-500">From</span>}
                {formatPrice(startingPrice(product))}
              </p>
              <p className="mt-5 text-base leading-relaxed text-cocoa-600 sm:text-lg">{product.details}</p>

              {product.needsPhoto && (
                <p className="mt-5 flex items-start gap-3 rounded-2xl bg-orange-50 p-4 text-sm text-orange-800 ring-1 ring-orange-200">
                  <Camera className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  After sending your order on WhatsApp, share the photo you want printed in the same chat.
                </p>
              )}

              <div className="mt-8">
                <AddToCart product={product} />
              </div>

              <ul className="mt-8 space-y-3 border-t border-gold-200/70 pt-6">
                {promises.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-3 text-sm text-cocoa-700">
                    <Icon className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-cocoa-500">{siteConfig.priceNote}</p>
            </div>
          </div>
        </Container>
      </div>

      {related.length > 0 && (
        <section className="bg-cream-50 py-16 sm:py-20" aria-labelledby="related-heading">
          <Container>
            <h2 id="related-heading" className="text-3xl font-medium">
              You may also like
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {related.map((item) => (
                <li key={item.slug}>
                  <ProductCard product={item} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(productJsonLd(product)) }} />
    </>
  );
}
