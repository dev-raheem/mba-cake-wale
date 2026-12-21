/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  MEMORIES (home page photo strip)
 * ─────────────────────────────────────────────────────────────────────────────
 *  Real photos from MBA CAKE WALE's journey, shared by the team.
 *
 *  Add a photo:
 *   1. Save two WebP copies in /public/images/memories/: "<name>.webp" (up to
 *      1280 px, for the full-screen view) and "<name>-sm.webp" (480 px tall,
 *      for the strip).
 *   2. Add an entry below with the small copy's width and height.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { founder } from "./founder-story";

export interface Memory {
  id: string;
  /** 480 px tall copy, used in the moving strip. */
  thumb: string;
  /** Full-size copy, used in the full-screen viewer. */
  full: string;
  /** Size of `thumb`, in pixels. */
  width: number;
  height: number;
  alt: string;
  title: string;
  caption: string;
}

const photo = (id: string, width: number, height: number, text: Pick<Memory, "alt" | "title" | "caption">): Memory => ({
  id,
  thumb: `/images/memories/${id}-sm.webp`,
  full: `/images/memories/${id}.webp`,
  width,
  height,
  ...text,
});

export const memories: Memory[] = [
  photo("founder-at-outlet", 720, 480, {
    alt: `${founder.name}, Founder & CEO, in front of the lit MBA Cake Wale sign at the outlet`,
    title: founder.name,
    caption: "Founder & CEO, at our outlet",
  }),
  photo("opening-guest-1", 720, 480, {
    alt: "Our founder presenting a memento to a guest at the MBA Cake Wale opening",
    title: "Honouring our guests",
    caption: "Opening day",
  }),
  photo("opening-team", 720, 480, {
    alt: "Our founder with friends and team members in front of the MBA Cake Wale sign",
    title: "Our team & friends",
    caption: "Together on our big day",
  }),
  photo("honouring-well-wisher", 360, 480, {
    alt: "Our founder presenting a memento to a well-wisher in her office",
    title: "Honouring our well-wishers",
    caption: "A heartfelt thank-you",
  }),
  photo("opening-celebration", 720, 480, {
    alt: "Guests and friends celebrating with our founder inside the MBA Cake Wale outlet",
    title: "Celebrating together",
    caption: "Inside our outlet",
  }),
  photo("opening-guest-2", 720, 480, {
    alt: "Our founder presenting a memento to a guest in front of the balloon-decorated outlet",
    title: "Blessings from special guests",
    caption: "Opening day",
  }),
  photo("hampers-with-friends", 640, 480, {
    alt: "Our founder and friends with Mehman Nawazi and Mr. Cookie gift hampers",
    title: "Mehman Nawazi & Mr. Cookie",
    caption: "Hampers, shared with friends",
  }),
  photo("opening-guest-3", 720, 480, {
    alt: "Our founder presenting a memento to a guest at the opening",
    title: "With gratitude",
    caption: "Thank you for coming",
  }),
];
