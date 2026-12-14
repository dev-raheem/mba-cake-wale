import type { CollectionId } from "@/data/catalog-types";

/** Each collection keeps the parent brand's language with its own accent. */
export const collectionThemes: Record<
  CollectionId,
  {
    surface: string;
    eyebrow: string;
    title: string;
    text: string;
    ring: string;
    button: "primary" | "gold";
    cardTone: "light" | "warm" | "dark";
    featuredSlug: string;
    native?: string;
  }
> = {
  "signature-cakes": {
    surface: "bg-paper",
    eyebrow: "text-gold-700",
    title: "text-cocoa-900",
    text: "text-cocoa-600",
    ring: "ring-gold-200/70",
    button: "primary",
    cardTone: "light",
    featuredSlug: "floral-tier-designer",
  },
  "mehman-nawazi": {
    surface: "bg-jaali",
    eyebrow: "text-orange-700",
    title: "text-orange-800",
    text: "text-cocoa-600",
    ring: "ring-orange-200",
    button: "primary",
    cardTone: "warm",
    featuredSlug: "classic-namkeen-mix",
    native: "मेहमान नवाज़ी",
  },
  "mr-cookie": {
    surface: "bg-pinstripe",
    eyebrow: "text-gold-300",
    title: "text-gold-200",
    text: "text-cream-200/75",
    ring: "ring-gold-500/30",
    button: "gold",
    cardTone: "dark",
    featuredSlug: "mr-cookie-signature-gift-box",
  },
};
