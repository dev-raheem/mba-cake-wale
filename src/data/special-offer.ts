/**
 * SPECIAL-DAY OFFER POPUP
 * Shown once per visit, on every page except the cart, until the offer day
 * ends (India time). After that it disappears by itself.
 *
 * To run a new offer: change `id` (so visitors who closed the old popup see
 * the new one), `day`, and the wording below.
 */

import { founder } from "./founder-story";

export const specialOffer = {
  id: "13-rajab-founder-birthday-2026",
  /** The offer day in India time, as YYYY-MM-DD. */
  day: "2026-12-23",
  dayLabel: "23 December",
  headline: { lead: "Up to", highlight: "15% off" },
  occasions: [
    { icon: "moon", label: "13 Rajab" },
    { icon: "cake", label: "Founder & CEO's Birthday" },
  ],
  text: `Celebrate 13 Rajab and the birthday of our Founder & CEO, ${founder.name}, with us on 23 December.`,
  note: "Valid on 23 December only · Not on Mini & Nano Cakes · T&C apply",
} as const;
