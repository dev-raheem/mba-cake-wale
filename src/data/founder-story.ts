/**
 * FOUNDER'S STORY & CUSTOMER PROMISES, as told by MBA CAKE WALE.
 * Shown on the Our Story page and (in short) on the home page.
 */

import { siteConfig } from "@/config/site";
import { leadership } from "./leadership";

export const founder = leadership[0];

export const founderStory = {
  eyebrow: "Our Founder's Motive",
  title: { lead: "Great cakes should", highlight: "never be a luxury." },
  lead: `When ${founder.name} founded ${siteConfig.name}, the motive was simple and clear: every family in Jaunpur should get fresh, high-quality, 100% pure veg cakes at a price that feels fair.`,
  paragraphs: [
    "That promise was kept with prices, not just words. For two full months after the inauguration of our first and second outlets, we sold cakes in every flavour at just ₹199 for half kg and ₹399 for one kg, so that our taste could reach as many people as possible.",
    "Then came cakes made for the people we love most: All the Mithai Cakes range, launched especially for our senior customers, and Mini & Nano Cakes for couples and best friends.",
  ],
  motto: ["Fresh.", "Pure veg.", "Fairly priced.", "For everyone."],
};

/** The inauguration offer at our 1st and 2nd outlets (a past offer). */
export const launchOffer = {
  label: "Our inauguration offer",
  tag: "Every flavour",
  note: "For 2 full months after the opening of our 1st and 2nd outlets.",
  prices: [
    { amount: "₹199", weight: "Half kg cake" },
    { amount: "₹399", weight: "1 kg cake" },
  ],
};

export type PromiseIcon = "mithai" | "mini" | "city" | "radius" | "weather" | "discount" | "occasion" | "baby";

export interface CustomerPromise {
  icon: PromiseIcon;
  title: string;
  text: string;
}

export interface PromiseGroup {
  id: string;
  title: string;
  promises: CustomerPromise[];
}

export const promiseGroups: PromiseGroup[] = [
  {
    id: "cakes",
    title: "Cakes for every heart",
    promises: [
      {
        icon: "mithai",
        title: "All Mithai Cakes",
        text: "Launched especially for our senior customers: the taste of traditional mithai, in a cake.",
      },
      {
        icon: "mini",
        title: "Mini & Nano Cakes",
        text: "Made for couples and best friends, for the small moments that matter.",
      },
    ],
  },
  {
    id: "delivery",
    title: "Delivery, in every weather",
    promises: [
      {
        icon: "city",
        title: "Free delivery in Jaunpur city",
        text: "Home delivery anywhere in the city is always free.",
      },
      {
        icon: "radius",
        title: `Free up to ${siteConfig.delivery.freeRadiusKm} KM`,
        text: `On baked items worth ₹${siteConfig.delivery.freeRadiusMinOrder.toLocaleString("en-IN")} or more.`,
      },
      {
        icon: "weather",
        title: "The farthest reach in Jaunpur",
        text: "Our team delivers farther across Jaunpur than anyone else: summer heat, monsoon rain or winter fog.",
      },
    ],
  },
  {
    id: "rewards",
    title: "Rewards for our family",
    promises: [
      {
        icon: "discount",
        title: "12 discounts every year",
        text: "Our regular customers enjoy a discount twelve times a year.",
      },
      {
        icon: "occasion",
        title: "Occasion discounts for all",
        text: "Festivals and special occasions bring discounts for everyone.",
      },
      {
        icon: "baby",
        title: "Flat 20% off on baby's 1st birthday",
        text: "On customised cakes of 2 kg or more, for our little customers celebrating their first birthday.",
      },
    ],
  },
];

/** Standing offer for our littlest customers, shown on the home page. */
export const firstBirthdayOffer = {
  eyebrow: "First Birthday Offer",
  title: { lead: "Flat 20% off", rest: "on your baby's 1st birthday cake" },
  text: "On customised cakes of 2 kg or more. Share your theme with us, and we will bake your imagination.",
  conditions: [
    { icon: "baby", label: "Baby's 1st birthday" },
    { icon: "palette", label: "Customised cake" },
    { icon: "weight", label: "2 kg or more" },
  ],
} as const;

/** The yearly Top 12 customer rewards. */
export const topTwelve = {
  eyebrow: "Yearly rewards",
  title: "Top 12 Customers of the Year",
  text: "The 12 customers who buy the most cakes from us in a year receive special rewards.",
  referral: "Recommendations count too: every cake bought by someone you recommend counts as your own.",
};
