import type { NextConfig } from "next";

/**
 * Fully static export (`out/`), deployed to Cloudflare Pages.
 * Static export doesn't support Cache Components / Partial Prefetching or
 * on-demand image optimisation, so images are pre-sized in /public instead.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
