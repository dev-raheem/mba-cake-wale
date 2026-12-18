/** OUR STORY: the MBA CAKE WALE journey, as provided by the company. */

import { collaborationOutlets } from "./outlets";

export type MilestoneIcon = "kitchen" | "badge" | "store" | "handshake" | "spark" | "cookie";

export interface Milestone {
  id: string;
  date: string;
  title: string;
  summary: string;
  points?: string[];
  address?: string;
  icon: MilestoneIcon;
}

export const milestones: Milestone[] = [
  {
    id: "beginning",
    date: "November 2022",
    title: "The Beginning",
    summary:
      "MBA CAKE WALE was formed as a cloud kitchen in late November 2022. Sharib Hasan Khan and Adarsh Kumar Singh personally offered free home delivery up to 12 KM (T&C applied).",
    icon: "kitchen",
  },
  {
    id: "brand",
    date: "March 2023",
    title: "A Name Is Born",
    summary:
      "The name “MBA CAKE WALE” was given by our Founder & CEO, Sharib Hasan Khan, and registered in March 2023.",
    icon: "badge",
  },
  {
    id: "first-outlet",
    date: "26 June 2023",
    title: "Our First Official Outlet",
    summary:
      "From a cloud kitchen to a home of our own: Sharib Hasan Khan, Adarsh Kumar Singh and Kaif Khan opened the first official MBA CAKE WALE outlet in Jaunpur.",
    address: "Jesis Chauraha Road, Beside Maharaja Titan Showroom, Jaunpur – 222001",
    icon: "store",
  },
  {
    id: "collaborations",
    date: "Within One Year",
    title: "Growing Together",
    summary: "Within a year, MBA CAKE WALE began reaching more customers through collaborations. Our collaboration outlets:",
    points: collaborationOutlets.map((outlet) => `${outlet.order}: ${outlet.name}`),
    icon: "handshake",
  },
  {
    id: "second-outlet",
    date: "13 April 2025",
    title: "Our Second Main Outlet",
    summary: "Our Founder & CEO, Sharib Hasan Khan, opened the second main MBA CAKE WALE outlet.",
    address: "Jaunpur Junction Road, Sutahatti Chauraha, Beside HDFC Bank, Jaunpur – 222001",
    icon: "store",
  },
  {
    id: "innovation",
    date: "Innovation",
    title: "New Ideas, New Treats",
    summary: "We kept bringing new ideas, products and services to Jaunpur:",
    points: [
      "Free home delivery up to 12 KM (T&C applied)",
      "All Mithai Cakes",
      "Mini Cakes",
      "Nano Cakes for couples & best friends",
      "Mini Pastries for kids",
    ],
    icon: "spark",
  },
  {
    id: "new-brands",
    date: "New Categories",
    title: "Mehman Nawazi & Mr. Cookie",
    summary:
      "Founder & CEO Sharib Hasan Khan and CMO Lawkush Tirpathi introduced two new product families:",
    points: [
      "MEHMAN NAWAZI: biscuits & namkeens for middle-class families, with good taste at a reasonable price",
      "MR. COOKIE: premium cookies for upper-class families, with pure, real taste at a genuine price",
    ],
    icon: "cookie",
  },
];
