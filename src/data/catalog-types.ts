/** Shared types for products, categories and collections. */

export type CollectionId = "signature-cakes" | "mehman-nawazi" | "mr-cookie";

export type CategoryId =
  | "birthday"
  | "anniversary"
  | "chocolate"
  | "designer"
  | "photo"
  | "mithai"
  | "mini"
  | "nano"
  | "mini-pastries"
  | "cookies"
  | "namkeen"
  | "premium-cookies";

/** Illustration presets used when a real product photo is not yet available. */
export type ArtKind =
  | "round"
  | "drip"
  | "tiered"
  | "heart"
  | "photo"
  | "mithai"
  | "mini"
  | "nano"
  | "pastry"
  | "cookies"
  | "namkeen"
  | "giftbox";

export type ArtTopping =
  | "berries"
  | "cherries"
  | "chocolate"
  | "rosettes"
  | "flowers"
  | "goldleaf"
  | "sprinkles"
  | "nuts"
  | "kaju"
  | "saffron"
  | "candles"
  | "hearts"
  | "chips"
  | "none";

export type ArtBackground = "cream" | "blush" | "gold" | "cocoa" | "saffron" | "sage";

export interface ArtSpec {
  kind: ArtKind;
  /** Main colour (frosting / dough). */
  base: string;
  /** Secondary colour (sponge layers / side). */
  layer?: string;
  /** Topping, drip or decoration colour. */
  accent: string;
  topping?: ArtTopping;
  background?: ArtBackground;
}

export interface ProductVariant {
  /** Stable id used in the cart, e.g. "0.5kg". Do not change once live. */
  id: string;
  /** Label shown to customers, e.g. "½ kg". */
  label: string;
  /** Price in Indian Rupees. */
  price: number;
}

export interface Product {
  /** URL-safe id, e.g. "belgian-chocolate-truffle". Must be unique. */
  slug: string;
  name: string;
  /** One-line description for product cards. */
  description: string;
  /** Longer description for the product page. */
  details: string;
  category: CategoryId;
  collection: CollectionId;
  /** At least one variant. The first one is the default. */
  variants: [ProductVariant, ...ProductVariant[]];
  /**
   * Real product photo in /public, e.g. "/images/products/black-forest.jpg".
   * When empty, an illustration is shown instead.
   */
  image?: string;
  art: ArtSpec;
  bestseller?: boolean;
  /** Show a "message on cake" field. */
  allowsMessage?: boolean;
  /** Photo cakes: remind the customer to share their photo on WhatsApp. */
  needsPhoto?: boolean;
  /** Hidden from the website by the admin (not sold online right now). */
  hidden?: boolean;
  /** Added from the admin page rather than this catalogue. */
  fromAdmin?: boolean;
}

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  collection: CollectionId;
  art: ArtSpec;
  /** Short rule shown with the category, e.g. that offers don't apply. */
  note?: string;
}

export interface Collection {
  id: CollectionId;
  name: string;
  /** Small line shown above the collection name. */
  eyebrow: string;
  tagline: string;
  description: string;
  href: string;
}
