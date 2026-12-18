import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Generated once at build time (static export). */
export const dynamic = "force-static";

/**
 * Lets customers add MBA CAKE WALE to their phone's home screen, where it
 * opens full screen like an app (with quick shortcuts on a long press).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} · ${siteConfig.city}`,
    short_name: siteConfig.name,
    description: siteConfig.seo.description,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fcf7ee",
    theme_color: "#fcf7ee",
    categories: ["food", "shopping"],
    icons: [
      { src: "/brand/app-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "Order Cakes", short_name: "Cakes", url: "/cakes" },
      { name: "Your Cart", short_name: "Cart", url: "/cart" },
      { name: "Our Outlets", short_name: "Outlets", url: "/outlets" },
    ],
  };
}
