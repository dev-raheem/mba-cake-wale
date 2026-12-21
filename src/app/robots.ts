import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/** Generated once at build time (static export). */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/cart", "/account", "/admin"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
