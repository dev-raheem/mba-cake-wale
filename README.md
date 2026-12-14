# MBA CAKE WALE: Cakes & More

Website for MBA CAKE WALE, Jaunpur. Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and Lucide icons.
Orders are sent to the bakery on WhatsApp. There is no backend or database.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm run lint
npm run typecheck
```

## Before going live

| What | Where |
| --- | --- |
| Phone & WhatsApp ordering number (set: +91 6307 229 612) | `src/config/site.ts`, or `NEXT_PUBLIC_*` in `.env.local` |
| Email, Instagram / Facebook / YouTube | `.env.local` (see `.env.example`) or `src/config/site.ts` |
| Website address (for SEO and sharing) | `NEXT_PUBLIC_SITE_URL` |
| Official logo (set) | `public/brand/mba-cake-wale-logo.png` (favicons in `src/app/icon.png`, `apple-icon.png`) |
| Real menu, prices and descriptions | `src/data/products.ts` (currently **sample data**) |
| Photos of Kaif Khan and Lawkush Tirpathi | `public/images/leadership/` + `photo` in `src/data/leadership.ts` |
| Exact Google Maps pins for the outlets | `mapsUrl` in `src/data/outlets.ts` |

Values in `.env.local` override the defaults in `src/config/site.ts`. Anything left empty is hidden from the site.

## Product visuals

Every product, and the homepage hero scene, is a hand-drawn SVG illustration written in code
(`src/components/product/product-art.tsx`, `src/components/home/hero-art.tsx`). They need no image files or external services.
Each product's look (cake type, colours, toppings, background) is set by its `art` field in `src/data/products.ts`.

To use a real photograph instead, put it in `public/images/products/` and set `image: "/images/products/<file>.jpg"` on the
product. The photo then replaces the illustration everywhere.

## How ordering works

1. The customer picks a product, weight/size, quantity and an optional message on the cake.
2. The cart is saved in the browser (localStorage).
3. At checkout they enter their name, mobile, home delivery address or pickup outlet, and preferred date and time. Every field is validated.
4. The site opens WhatsApp with the full order message. The order counts as placed only once the customer sends it, and is confirmed only when the team replies.

## Project structure

```
src/
  config/site.ts          brand, contact, WhatsApp, social, delivery wording
  data/                   products (sample), outlets, leadership, timeline
  lib/                    cart store, WhatsApp message builder, validation, SEO
  components/             UI, layout, product, home, story, leadership, outlets, contact, cart
  app/                    pages: /, /our-story, /cakes, /products, /products/[slug], /outlets, /contact, /cart
```

SEO: per-page titles and descriptions, Open Graph image, `sitemap.xml`, `robots.txt`, and Organization + Bakery (per outlet)
+ Product structured data.
