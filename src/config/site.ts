/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  MBA CAKE WALE — CENTRAL SITE CONFIGURATION
 * ─────────────────────────────────────────────────────────────────────────────
 *  Everything a non-developer may need to change lives here:
 *  contact numbers, WhatsApp ordering number, social links, logo, and
 *  delivery wording.
 *
 *  Values can be set in two ways:
 *   1. In a `.env.local` file (recommended for deployment). See `.env.example`.
 *   2. Directly in this file, by replacing the empty strings below.
 *
 *  IMPORTANT: Never put an unverified number or link here. Empty values are
 *  hidden from the website automatically.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/**
 * Normalise a phone number to international digits, so
 * "+91 98xxx xxxxx", "098xxxxxxxx" and "98xxxxxxxx" all become "9198xxxxxxxx".
 */
function toInternationalDigits(value: string | undefined): string {
  const digits = (value ?? "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

export const siteConfig = {
  name: "MBA CAKE WALE",
  tagline: "CAKES & MORE",
  established: 2023,
  city: "Jaunpur",
  region: "Uttar Pradesh",

  /** Public URL of the deployed website, used for SEO and social previews. */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://mba-cake-wale.raheemkhan458.workers.dev").replace(/\/$/, ""),

  seo: {
    title: "MBA CAKE WALE | Premium Cakes, Pastries & Bakery in Jaunpur",
    description:
      "Discover delicious cakes, pastries, cookies and namkeens at MBA CAKE WALE, Jaunpur. Explore our collections and order your favourites online.",
    keywords: [
      "MBA CAKE WALE",
      "cake shop in Jaunpur",
      "bakery in Jaunpur",
      "birthday cake Jaunpur",
      "anniversary cake Jaunpur",
      "designer cakes Jaunpur",
      "photo cake Jaunpur",
      "mithai cake",
      "rasmalai cake",
      "mini cakes",
      "nano cakes",
      "pastries Jaunpur",
      "cookies Jaunpur",
      "namkeen Jaunpur",
      "online cake order Jaunpur",
      "cake home delivery Jaunpur",
    ],
  },

  /**
   * Official logo (the round gold badge), stored in /public/brand/.
   * Shown unaltered: never cropped or recoloured.
   */
  logo: {
    src: "/brand/mba-cake-wale-logo.png",
    width: 1023,
    height: 1023,
    /** Pre-sized copies (the static site serves images as-is). */
    small: "/brand/mba-cake-wale-logo-144.png",
    medium: "/brand/mba-cake-wale-logo-320.png",
  },

  contact: {
    /** Phone number for calls, with country code, e.g. "+91 98XXXXXXXX". */
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+91 6307 229 612",
    /**
     * WhatsApp Business number that receives orders and enquiries.
     * Include the country code, e.g. "+91 98XXXXXXXX".
     */
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+91 6307 229 612",
    /** Business email, e.g. "hello@example.com". */
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  },

  /** Official social media profile URLs. Leave empty to hide. */
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  },

  delivery: {
    freeRadiusKm: 12,
    /** Short label used on badges. */
    shortLabel: "Free home delivery up to 12 KM*",
    /** Full wording shown in cart and policy notes. */
    terms:
      "Free home delivery is available up to 12 KM, subject to terms & conditions. Delivery beyond 12 KM, and every delivery slot, is confirmed by our team on WhatsApp.",
  },

  /** Shown under product images. */
  imageNote: "Images are for representation only. Actual product may vary.",

  /** Wording shown wherever prices appear. */
  priceNote:
    "Prices are indicative and may vary with design, flavour and weight. The final amount is confirmed by our team on WhatsApp before your order is accepted.",
} as const;

/** WhatsApp number as digits only (for wa.me links). Empty if not configured. */
export const whatsappDigits = toInternationalDigits(siteConfig.contact.whatsapp);
export const isWhatsAppConfigured = whatsappDigits.length >= 11;

/** Phone number as a tel: link. Empty if not configured. */
export const phoneHref = siteConfig.contact.phone
  ? `tel:+${toInternationalDigits(siteConfig.contact.phone)}`
  : "";

/** Phone number in international digits for structured data. Empty if not configured. */
export const phoneInternational = siteConfig.contact.phone
  ? `+${toInternationalDigits(siteConfig.contact.phone)}`
  : "";

export const socialLinks = (
  [
    { id: "instagram", label: "Instagram", href: siteConfig.social.instagram },
    { id: "facebook", label: "Facebook", href: siteConfig.social.facebook },
    { id: "youtube", label: "YouTube", href: siteConfig.social.youtube },
  ] as const
).filter((link) => link.href.length > 0);

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "Our Story", href: "/our-story" },
  { label: "Cakes", href: "/cakes" },
  { label: "Products", href: "/products" },
  { label: "Our Outlets", href: "/outlets" },
  { label: "Contact", href: "/contact" },
] as const;
