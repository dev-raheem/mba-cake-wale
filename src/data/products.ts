/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  PRODUCT CATALOGUE
 * ─────────────────────────────────────────────────────────────────────────────
 *  ⚠️  SAMPLE DATA. The product names, descriptions and prices below are
 *  placeholders, written so the website can be tested end-to-end.
 *  Replace them with MBA CAKE WALE's real menu before going live.
 *
 *  How to edit:
 *   • Change a price: edit `price` inside `variants`.
 *   • Add a real photo: put the file in /public/images/products/ and set
 *     `image: "/images/products/your-file.jpg"`. The illustration is then
 *     replaced by the photo automatically.
 *   • Add a product: copy any block, give it a new unique `slug`.
 *   • Remove a product: delete its block.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { Category, CategoryId, Collection, CollectionId, Product } from "./catalog-types";

export const collections: Collection[] = [
  {
    id: "signature-cakes",
    name: "MBA CAKE WALE Signature Cakes",
    eyebrow: "The Signature Collection",
    tagline: "Celebration cakes, baked fresh in Jaunpur.",
    description:
      "Birthday, anniversary, designer, photo and our much-loved Mithai Cakes, plus Mini Cakes, Nano Cakes for couples & best friends and Mini Pastries for little ones.",
    href: "/products#signature-cakes",
  },
  {
    id: "mehman-nawazi",
    name: "MEHMAN NAWAZI",
    eyebrow: "Cookies & Namkeens",
    tagline: "Hospitality in every bite.",
    description:
      "Our biscuits & namkeens are made for middle-class families: good taste at a reasonable price. Perfect for guests or tea time.",
    href: "/products#mehman-nawazi",
  },
  {
    id: "mr-cookie",
    name: "MR. COOKIE",
    eyebrow: "Premium Cookies",
    tagline: "Indulgence, perfected.",
    description:
      "Our premium range, loved by upper-class families: pure, real taste at a genuine price. Perfect for VIP guests or tea time.",
    href: "/products#mr-cookie",
  },
];

/**
 * Mini and Nano Cakes: no discounts or promo codes, and no free home
 * delivery. Customers buy them at an outlet or pay a delivery charge.
 * The rule itself lives in src/lib/pricing.ts (SMALL_CAKE_CATEGORIES).
 */
const SMALL_CAKE_NOTE = "No discounts or promo codes · Delivery charge applies";

export const categories: Category[] = [
  {
    id: "birthday",
    name: "Birthday Cakes",
    short: "Make every birthday sweeter",
    collection: "signature-cakes",
    art: { kind: "round", base: "#F6C1C9", layer: "#FFF1F0", accent: "#D7263D", topping: "candles", background: "blush" },
  },
  {
    id: "anniversary",
    name: "Anniversary Cakes",
    short: "For the moments you share",
    collection: "signature-cakes",
    art: { kind: "heart", base: "#F8EFE6", layer: "#A3172F", accent: "#C69A2C", topping: "goldleaf", background: "blush" },
  },
  {
    id: "chocolate",
    name: "Chocolate Cakes",
    short: "Rich, dark and decadent",
    collection: "signature-cakes",
    art: { kind: "drip", base: "#5A3221", layer: "#7A4A2E", accent: "#2B160C", topping: "chocolate", background: "gold" },
  },
  {
    id: "designer",
    name: "Designer Cakes",
    short: "Made-to-order showpieces",
    collection: "signature-cakes",
    art: { kind: "tiered", base: "#FBF5EC", accent: "#C69A2C", topping: "flowers", background: "cream" },
  },
  {
    id: "photo",
    name: "Photo Cakes",
    short: "Your favourite memory, on a cake",
    collection: "signature-cakes",
    art: { kind: "photo", base: "#FFF8EE", accent: "#E07436", background: "saffron" },
  },
  {
    id: "mithai",
    name: "All Mithai Cakes",
    short: "Indian mithai meets cake",
    collection: "signature-cakes",
    art: { kind: "mithai", base: "#F6E7C1", layer: "#FFF6E0", accent: "#E3A21A", topping: "saffron", background: "saffron" },
  },
  {
    id: "mini",
    name: "Mini Cakes",
    short: "Small cakes, big smiles",
    collection: "signature-cakes",
    art: { kind: "mini", base: "#FFF4D6", layer: "#F7D774", accent: "#C8102E", topping: "cherries", background: "cream" },
    note: SMALL_CAKE_NOTE,
  },
  {
    id: "nano",
    name: "Nano Cakes",
    short: "For couples & best friends",
    collection: "signature-cakes",
    art: { kind: "nano", base: "#F7C6CF", accent: "#D7263D", topping: "hearts", background: "blush" },
    note: SMALL_CAKE_NOTE,
  },
  {
    id: "mini-pastries",
    name: "Mini Pastries",
    short: "Little treats for kids",
    collection: "signature-cakes",
    art: { kind: "pastry", base: "#F7C6CF", layer: "#FFF1E6", accent: "#E07436", topping: "sprinkles", background: "blush" },
  },
  {
    id: "cookies",
    name: "Cookies",
    short: "Chai-time favourites",
    collection: "mehman-nawazi",
    art: { kind: "cookies", base: "#E3AE6C", accent: "#6B4423", topping: "chips", background: "saffron" },
  },
  {
    id: "namkeen",
    name: "Namkeens",
    short: "Crunchy, spiced, irresistible",
    collection: "mehman-nawazi",
    art: { kind: "namkeen", base: "#E2A644", accent: "#C1440E", background: "saffron" },
  },
  {
    id: "premium-cookies",
    name: "Premium Cookies",
    short: "Gift-worthy indulgence",
    collection: "mr-cookie",
    art: { kind: "cookies", base: "#8A5A3B", accent: "#2B160C", topping: "chips", background: "cocoa" },
  },
];

/** Cake categories, in the order they appear on the Cakes page. */
export const cakeCategoryIds: CategoryId[] = [
  "birthday",
  "anniversary",
  "chocolate",
  "designer",
  "photo",
  "mithai",
  "mini",
  "nano",
  "mini-pastries",
];

const halfAndOneKg = (half: number, one: number): Product["variants"] => [
  { id: "500g", label: "½ kg", price: half },
  { id: "1kg", label: "1 kg", price: one },
];

const productList: Product[] = [
  /* ── Birthday ─────────────────────────────────────────────────────────── */
  {
    slug: "classic-black-forest",
    name: "Classic Black Forest",
    description: "Chocolate sponge, whipped cream and cherries. A timeless favourite.",
    details:
      "Soft chocolate sponge layered with light whipped cream and cherries, finished with chocolate shavings. A crowd-pleaser for every birthday table.",
    category: "birthday",
    collection: "signature-cakes",
    variants: halfAndOneKg(399, 749),
    art: { kind: "round", base: "#F7F1EA", layer: "#4A2A1C", accent: "#A3142E", topping: "cherries", background: "blush" },
    allowsMessage: true,
  },
  {
    slug: "butterscotch-crunch",
    name: "Butterscotch Crunch",
    description: "Butterscotch cream with crunchy caramel praline.",
    details:
      "Vanilla sponge with butterscotch cream and a generous caramel praline crunch. Sweet, nutty and loved by all ages.",
    category: "birthday",
    collection: "signature-cakes",
    variants: halfAndOneKg(399, 749),
    art: { kind: "round", base: "#F2C27B", layer: "#FBEBC8", accent: "#B4691F", topping: "nuts", background: "cream" },
    allowsMessage: true,
  },
  {
    slug: "strawberry-bliss",
    name: "Strawberry Bliss",
    description: "Fresh strawberry cream on a light vanilla sponge.",
    details:
      "A pretty-in-pink celebration cake with strawberry cream and a soft vanilla sponge, decorated with berries.",
    category: "birthday",
    collection: "signature-cakes",
    variants: halfAndOneKg(449, 849),
    art: { kind: "round", base: "#F6C1C9", layer: "#FFF1F0", accent: "#D7263D", topping: "berries", background: "blush" },
    allowsMessage: true,
  },

  /* ── Anniversary ──────────────────────────────────────────────────────── */
  {
    slug: "red-velvet-heart",
    name: "Red Velvet Heart",
    description: "Heart-shaped red velvet with cream cheese frosting.",
    details:
      "Velvety red sponge with smooth cream cheese frosting, shaped as a heart and finished with a touch of gold. Made for anniversaries and special dates.",
    category: "anniversary",
    collection: "signature-cakes",
    variants: halfAndOneKg(549, 999),
    art: { kind: "heart", base: "#F8EFE6", layer: "#A3172F", accent: "#C69A2C", topping: "goldleaf", background: "blush" },
    allowsMessage: true,
  },
  {
    slug: "rose-pistachio-romance",
    name: "Rose Pistachio Romance",
    description: "Delicate rose cream with pistachio and petals.",
    details:
      "A fragrant rose-flavoured cream cake with pistachio, finished with edible petals. Elegant and romantic.",
    category: "anniversary",
    collection: "signature-cakes",
    variants: halfAndOneKg(599, 1099),
    art: { kind: "round", base: "#F6E3E1", layer: "#D7E2B5", accent: "#D9707F", topping: "flowers", background: "sage" },
    allowsMessage: true,
  },

  /* ── Chocolate ────────────────────────────────────────────────────────── */
  {
    slug: "chocolate-truffle",
    name: "Truffle Cake",
    description: "Dense chocolate sponge with silky truffle ganache.",
    details:
      "Moist chocolate sponge layered and coated with rich chocolate truffle ganache. Pure indulgence for chocolate lovers.",
    category: "chocolate",
    collection: "signature-cakes",
    variants: halfAndOneKg(499, 949),
    art: { kind: "drip", base: "#5A3221", layer: "#7A4A2E", accent: "#2B160C", topping: "chocolate", background: "gold" },
    bestseller: true,
    allowsMessage: true,
  },
  {
    slug: "choco-chiffon-cake",
    name: "Choco Chiffon Cake",
    description: "Light, airy chocolate chiffon sponge with silky chocolate cream.",
    details:
      "A feather-light chocolate chiffon sponge layered with smooth chocolate cream and finished with chocolate shavings. Rich in taste, light as a cloud.",
    category: "chocolate",
    collection: "signature-cakes",
    variants: halfAndOneKg(449, 849),
    art: { kind: "round", base: "#8B5A3C", layer: "#F3E3CF", accent: "#2B160C", topping: "chocolate", background: "blush" },
    bestseller: true,
    allowsMessage: true,
  },
  {
    slug: "choco-ganache-drip",
    name: "Choco Ganache Drip",
    description: "Chocolate cake with a glossy drip and chocolate treats.",
    details:
      "A showstopper chocolate cake with a glossy ganache drip, topped with assorted chocolates and gold accents.",
    category: "chocolate",
    collection: "signature-cakes",
    variants: halfAndOneKg(549, 999),
    art: { kind: "drip", base: "#F3E3CF", layer: "#5A3221", accent: "#3B1F12", topping: "goldleaf", background: "cream" },
    allowsMessage: true,
  },

  /* ── Designer ─────────────────────────────────────────────────────────── */
  {
    slug: "floral-tier-designer",
    name: "Floral Tier Designer Cake",
    description: "Two-tier cake with handcrafted floral details.",
    details:
      "An elegant two-tier designer cake with handcrafted floral decorations. Design, colours and flavour can be customised. Share your idea with us on WhatsApp.",
    category: "designer",
    collection: "signature-cakes",
    variants: [
      { id: "2kg", label: "2 kg", price: 2499 },
      { id: "3kg", label: "3 kg", price: 3499 },
    ],
    art: { kind: "tiered", base: "#FBF5EC", accent: "#D9A441", topping: "flowers", background: "blush" },
    allowsMessage: true,
  },
  {
    slug: "royal-gold-designer",
    name: "Royal Gold Designer Cake",
    description: "Ivory tiers with gold-leaf finish for grand occasions.",
    details:
      "Ivory tiers finished with gold-leaf detailing, made for weddings, engagements and milestone celebrations. Fully customisable.",
    category: "designer",
    collection: "signature-cakes",
    variants: [
      { id: "2kg", label: "2 kg", price: 2799 },
      { id: "3kg", label: "3 kg", price: 3899 },
    ],
    art: { kind: "tiered", base: "#F4EEE6", accent: "#C69A2C", topping: "goldleaf", background: "cocoa" },
    allowsMessage: true,
  },

  /* ── Photo ────────────────────────────────────────────────────────────── */
  {
    slug: "photo-print-cake",
    name: "Photo Print Cake",
    description: "Your favourite photo printed on a cake.",
    details:
      "Choose a flavour and send us your favourite photo. We print it on the cake with an edible print. After placing your order, share the photo with us on WhatsApp.",
    category: "photo",
    collection: "signature-cakes",
    variants: [
      { id: "1kg", label: "1 kg", price: 899 },
      { id: "2kg", label: "2 kg", price: 1699 },
    ],
    art: { kind: "photo", base: "#FFF8EE", accent: "#E07436", background: "saffron" },
    allowsMessage: true,
    needsPhoto: true,
  },

  /* ── All Mithai Cakes ─────────────────────────────────────────────────── */
  {
    slug: "rasmalai-cake",
    name: "Rasmalai Cake",
    description: "Saffron-milk soaked sponge topped with rasmalai.",
    details:
      "Our signature fusion: soft sponge soaked in saffron-cardamom milk, layered with cream and topped with rasmalai and pistachio.",
    category: "mithai",
    collection: "signature-cakes",
    variants: halfAndOneKg(599, 1099),
    art: { kind: "mithai", base: "#F6E7C1", layer: "#FFF6E0", accent: "#E3A21A", topping: "saffron", background: "saffron" },
    bestseller: true,
    allowsMessage: true,
  },
  {
    slug: "gulab-jamun-cake",
    name: "Gulab Jamun Cake",
    description: "Cardamom cream cake crowned with gulab jamuns.",
    details:
      "A celebration of Indian flavours: cardamom-scented sponge and cream, crowned with soft gulab jamuns.",
    category: "mithai",
    collection: "signature-cakes",
    variants: halfAndOneKg(549, 999),
    art: { kind: "mithai", base: "#F5E3C8", layer: "#FFF4E2", accent: "#6E2A12", topping: "berries", background: "cream" },
    bestseller: true,
    allowsMessage: true,
  },
  {
    slug: "kaju-katli-cake",
    name: "Kaju Katli Cake",
    description: "Cashew cream cake with kaju katli diamonds.",
    details:
      "Rich cashew-flavoured cream cake decorated with kaju katli diamonds. Perfect for festivals and family functions.",
    category: "mithai",
    collection: "signature-cakes",
    variants: halfAndOneKg(649, 1199),
    art: { kind: "mithai", base: "#F2E6D0", layer: "#FFF8EC", accent: "#CFC8BD", topping: "kaju", background: "gold" },
    bestseller: true,
    allowsMessage: true,
  },

  /* ── Mini Cakes ───────────────────────────────────────────────────────── */
  {
    slug: "mini-chocolate-cake",
    name: "Mini Chocolate Cake",
    description: "A small chocolate cake for small celebrations.",
    details:
      "All the joy of a chocolate cake in a smaller size, ideal for a quick celebration or a sweet surprise.",
    category: "mini",
    collection: "signature-cakes",
    variants: [{ id: "250g", label: "250 g", price: 249 }],
    art: { kind: "mini", base: "#5A3221", layer: "#7A4A2E", accent: "#C69A2C", topping: "chocolate", background: "cream" },
    allowsMessage: true,
  },
  {
    slug: "mini-pineapple-cake",
    name: "Mini Pineapple Cake",
    description: "Light pineapple cream with a cherry on top.",
    details: "A fresh, fruity pineapple cream cake in a mini size, topped with a cherry.",
    category: "mini",
    collection: "signature-cakes",
    variants: [{ id: "250g", label: "250 g", price: 199 }],
    art: { kind: "mini", base: "#FFF4D6", layer: "#F7D774", accent: "#C8102E", topping: "cherries", background: "saffron" },
    allowsMessage: true,
  },

  /* ── Nano Cakes ───────────────────────────────────────────────────────── */
  {
    slug: "nano-cake-for-couples",
    name: "Nano Cake for Couples",
    description: "A tiny heart-topped cake, made for couples.",
    details:
      "One tiny heart-topped nano cake, priced per piece. A sweet gesture for date nights and little celebrations together.",
    category: "nano",
    collection: "signature-cakes",
    variants: [{ id: "piece", label: "1 piece", price: 150 }],
    art: { kind: "nano", base: "#F7C6CF", accent: "#D7263D", topping: "hearts", background: "blush" },
  },
  {
    slug: "nano-cake-for-best-friends",
    name: "Nano Cake for Best Friends",
    description: "A colourful little cake, made for best friends.",
    details: "One colourful nano cake with sprinkles, priced per piece. Made for best friends to share a sweet moment.",
    category: "nano",
    collection: "signature-cakes",
    variants: [{ id: "piece", label: "1 piece", price: 150 }],
    art: { kind: "nano", base: "#F9E3B4", accent: "#E07436", topping: "sprinkles", background: "saffron" },
  },

  /* ── Mini Pastries ────────────────────────────────────────────────────── */
  {
    slug: "kids-mini-pastry-box",
    name: "Kids' Mini Pastry Box",
    description: "Colourful mini pastries, sized for little hands.",
    details:
      "An assortment of colourful mini pastries in kid-friendly portions. Great for school parties and return gifts.",
    category: "mini-pastries",
    collection: "signature-cakes",
    variants: [
      { id: "box-6", label: "Box of 6", price: 199 },
      { id: "box-12", label: "Box of 12", price: 379 },
    ],
    art: { kind: "pastry", base: "#F7C6CF", layer: "#FFF1E6", accent: "#E07436", topping: "sprinkles", background: "blush" },
  },
  {
    slug: "choco-mini-pastries",
    name: "Choco Mini Pastries",
    description: "Mini chocolate pastries with a creamy centre.",
    details: "Bite-sized chocolate pastries with a creamy centre. A little treat that kids love.",
    category: "mini-pastries",
    collection: "signature-cakes",
    variants: [
      { id: "box-6", label: "Box of 6", price: 219 },
      { id: "box-12", label: "Box of 12", price: 419 },
    ],
    art: { kind: "pastry", base: "#5A3221", layer: "#F3E3CF", accent: "#C69A2C", topping: "chocolate", background: "cream" },
  },

  /* ── MEHMAN NAWAZI · Cookies & Namkeens ───────────────────────────────── */
  {
    slug: "atta-jeera-cookies",
    name: "Atta Jeera Cookies",
    description: "Whole-wheat cookies with roasted cumin.",
    details: "Crisp whole-wheat cookies with a hint of roasted cumin. The perfect partner for your evening chai.",
    category: "cookies",
    collection: "mehman-nawazi",
    variants: [
      { id: "250g", label: "250 g", price: 99 },
      { id: "500g", label: "500 g", price: 189 },
    ],
    art: { kind: "cookies", base: "#D9A066", accent: "#5E3B1E", topping: "chips", background: "saffron" },
  },
  {
    slug: "classic-nankhatai",
    name: "Classic Nankhatai",
    description: "Melt-in-the-mouth cardamom shortbread.",
    details: "Traditional nankhatai with ghee and cardamom, topped with pistachio. Soft, crumbly and nostalgic.",
    category: "cookies",
    collection: "mehman-nawazi",
    variants: [
      { id: "250g", label: "250 g", price: 109 },
      { id: "500g", label: "500 g", price: 209 },
    ],
    art: { kind: "cookies", base: "#EBC78E", accent: "#7FA650", topping: "nuts", background: "cream" },
  },
  {
    slug: "coconut-cookies",
    name: "Coconut Cookies",
    description: "Golden cookies with toasted coconut.",
    details: "Golden, crunchy cookies made with toasted coconut. A light, everyday snack for the whole family.",
    category: "cookies",
    collection: "mehman-nawazi",
    variants: [
      { id: "250g", label: "250 g", price: 99 },
      { id: "500g", label: "500 g", price: 189 },
    ],
    art: { kind: "cookies", base: "#E8C48F", accent: "#FFFDF6", topping: "sprinkles", background: "saffron" },
  },
  {
    slug: "classic-namkeen-mix",
    name: "Classic Namkeen Mix",
    description: "A spicy-tangy mix of sev, peanuts and more.",
    details: "A balanced mix of crunchy sev, peanuts, lentils and spices. Ready for guests at a moment's notice.",
    category: "namkeen",
    collection: "mehman-nawazi",
    variants: [
      { id: "200g", label: "200 g", price: 69 },
      { id: "400g", label: "400 g", price: 129 },
    ],
    art: { kind: "namkeen", base: "#E2A644", accent: "#C1440E", background: "saffron" },
  },
  {
    slug: "masala-mathri",
    name: "Masala Mathri",
    description: "Flaky, spiced mathri for tea-time.",
    details: "Flaky, layered mathri with ajwain and black pepper. A tea-time classic in every Indian home.",
    category: "namkeen",
    collection: "mehman-nawazi",
    variants: [
      { id: "200g", label: "200 g", price: 79 },
      { id: "400g", label: "400 g", price: 149 },
    ],
    art: { kind: "cookies", base: "#E9C27F", accent: "#7A5A2A", topping: "chips", background: "cream" },
  },
  {
    slug: "aloo-bhujia",
    name: "Aloo Bhujia",
    description: "Thin, crispy potato sev with spices.",
    details: "Thin, crispy potato sev seasoned with a classic spice blend. Snack it on its own or sprinkle it over chaat.",
    category: "namkeen",
    collection: "mehman-nawazi",
    variants: [
      { id: "200g", label: "200 g", price: 69 },
      { id: "400g", label: "400 g", price: 129 },
    ],
    art: { kind: "namkeen", base: "#E8B54A", accent: "#B5651D", background: "cream" },
  },

  /* ── MR. COOKIE · Premium Cookies ─────────────────────────────────────── */
  {
    slug: "triple-chocolate-chunk",
    name: "Triple Chocolate Chunk",
    description: "Thick cookies loaded with three kinds of chocolate.",
    details: "Thick, chewy cookies loaded with dark, milk and white chocolate chunks. Our most indulgent cookie.",
    category: "premium-cookies",
    collection: "mr-cookie",
    variants: [
      { id: "box-6", label: "Box of 6", price: 349 },
      { id: "box-12", label: "Box of 12", price: 649 },
    ],
    art: { kind: "cookies", base: "#8A5A3B", accent: "#2B160C", topping: "chips", background: "cocoa" },
  },
  {
    slug: "pistachio-butter-cookies",
    name: "Pistachio Butter Cookies",
    description: "Buttery cookies with roasted pistachio.",
    details: "Rich butter cookies studded with roasted pistachio. Elegant, delicate and gift-ready.",
    category: "premium-cookies",
    collection: "mr-cookie",
    variants: [
      { id: "box-6", label: "Box of 6", price: 399 },
      { id: "box-12", label: "Box of 12", price: 749 },
    ],
    art: { kind: "cookies", base: "#F0D9A8", accent: "#7FA650", topping: "nuts", background: "cocoa" },
  },
  {
    slug: "red-velvet-cream-cheese-cookies",
    name: "Red Velvet Cream Cheese Cookies",
    description: "Soft red velvet cookies with white chocolate.",
    details: "Soft-baked red velvet cookies with white chocolate chips and a hint of cream cheese.",
    category: "premium-cookies",
    collection: "mr-cookie",
    variants: [
      { id: "box-6", label: "Box of 6", price: 399 },
      { id: "box-12", label: "Box of 12", price: 749 },
    ],
    art: { kind: "cookies", base: "#9E1B32", accent: "#FFF6E8", topping: "chips", background: "cocoa" },
  },
  {
    slug: "mr-cookie-signature-gift-box",
    name: "Mr. Cookie Signature Gift Box",
    description: "An assortment of our premium cookies in a gift box.",
    details:
      "A curated assortment of Mr. Cookie favourites in an elegant gift box. Made for festivals, corporate gifting and thoughtful surprises.",
    category: "premium-cookies",
    collection: "mr-cookie",
    variants: [
      { id: "box-12", label: "Box of 12", price: 799 },
      { id: "box-24", label: "Box of 24", price: 1499 },
    ],
    art: { kind: "giftbox", base: "#3A2316", accent: "#C69A2C", background: "gold" },
  },
];

/** Final catalogue. Products without an `image` show a hand-drawn illustration. */
export const products: Product[] = productList;

/* ── Helpers ────────────────────────────────────────────────────────────── */

/** Product pages that moved to a new address: old slug → new slug (redirected by the server). */
export const renamedProducts: Record<string, string> = {
  "nano-heart-for-two": "nano-cake-for-couples",
  "best-friends-nano-duo": "nano-cake-for-best-friends",
};

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getCategory(id: CategoryId): Category {
  const category = categories.find((item) => item.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

export function getCollection(id: CollectionId): Collection {
  const collection = collections.find((item) => item.id === id);
  if (!collection) throw new Error(`Unknown collection: ${id}`);
  return collection;
}

export function getProductsByCategory(id: CategoryId): Product[] {
  return products.filter((product) => product.category === id);
}

export function getProductsByCollection(id: CollectionId): Product[] {
  return products.filter((product) => product.collection === id);
}

export const cakes = products.filter((product) => product.collection === "signature-cakes");
/** Famous cakes, in the order MBA CAKE WALE lists them. */
const famousCakeOrder = ["rasmalai-cake", "kaju-katli-cake", "gulab-jamun-cake", "choco-chiffon-cake", "chocolate-truffle"];

export const bestsellers = products
  .filter((product) => product.bestseller)
  .sort((a, b) => {
    const rank = (slug: string) => (famousCakeOrder.includes(slug) ? famousCakeOrder.indexOf(slug) : famousCakeOrder.length);
    return rank(a.slug) - rank(b.slug);
  });

export function isCakeCategory(value: string): value is CategoryId {
  return (cakeCategoryIds as string[]).includes(value);
}

/** Lowest price across a product's variants. */
export function startingPrice(product: Product): number {
  return Math.min(...product.variants.map((variant) => variant.price));
}
