import { phoneInternational, siteConfig, socialLinks } from "@/config/site";
import { leadership } from "@/data/leadership";
import { mainOutlets } from "@/data/outlets";
import type { Product } from "@/data/catalog-types";

/** Serialise JSON-LD safely for a <script> tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Organization + one Bakery entry per outlet + WebSite. */
export function siteJsonLd() {
  const orgId = absoluteUrl("/#organization");
  const founder = leadership[0];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: siteConfig.name,
        slogan: siteConfig.tagline,
        url: absoluteUrl("/"),
        foundingDate: String(siteConfig.established),
        foundingLocation: { "@type": "Place", name: `${siteConfig.city}, ${siteConfig.region}, India` },
        founder: { "@type": "Person", name: founder.name, jobTitle: founder.role },
        ...(siteConfig.logo.src ? { logo: absoluteUrl(siteConfig.logo.src) } : {}),
        ...(phoneInternational ? { telephone: phoneInternational } : {}),
        ...(siteConfig.contact.email ? { email: siteConfig.contact.email } : {}),
        ...(socialLinks.length ? { sameAs: socialLinks.map((link) => link.href) } : {}),
      },
      ...mainOutlets.map((outlet) => ({
        "@type": "Bakery",
        "@id": absoluteUrl(`/outlets#${outlet.id}`),
        name: outlet.name,
        url: absoluteUrl("/outlets"),
        parentOrganization: { "@id": orgId },
        servesCuisine: ["Cakes", "Pastries", "Cookies", "Namkeen", "Indian Sweets"],
        areaServed: { "@type": "City", name: siteConfig.city },
        address: {
          "@type": "PostalAddress",
          streetAddress: outlet.addressLines.join(", "),
          addressLocality: outlet.locality,
          addressRegion: outlet.region,
          postalCode: outlet.postalCode,
          addressCountry: "IN",
        },
        ...(outlet.geo
          ? { geo: { "@type": "GeoCoordinates", latitude: outlet.geo.latitude, longitude: outlet.geo.longitude } }
          : {}),
        ...(outlet.mapsUrl ? { hasMap: outlet.mapsUrl } : {}),
        ...(phoneInternational ? { telephone: phoneInternational } : {}),
        ...(siteConfig.logo.src ? { image: absoluteUrl(siteConfig.logo.src) } : {}),
      })),
      {
        "@type": "WebSite",
        "@id": absoluteUrl("/#website"),
        url: absoluteUrl("/"),
        name: siteConfig.name,
        publisher: { "@id": orgId },
        creator: { "@type": "Person", name: "Raheem Khan", url: "https://raheemkhan.com" },
        inLanguage: "en-IN",
      },
    ],
  };
}

export function productJsonLd(product: Product) {
  const prices = product.variants.map((variant) => variant.price);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.details,
    url: absoluteUrl(`/products/${product.slug}`),
    ...(product.image ? { image: absoluteUrl(product.image) } : {}),
    brand: { "@type": "Brand", name: siteConfig.name },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: product.variants.length,
      seller: { "@id": absoluteUrl("/#organization") },
    },
  };
}
