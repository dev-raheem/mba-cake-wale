"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronRight, MapPin, Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/components/ui/cn";
import { InstagramIcon } from "@/components/ui/social-icons";
import { VegMark } from "@/components/ui/veg-mark";

const { delivery } = siteConfig;
const instagram = siteConfig.social.instagram;

const notes = [
  { id: "veg", icon: <VegMark label={null} className="size-3.5" />, text: "100% Pure Veg · Baked fresh" },
  { id: "city", icon: <Truck className="size-3.5 text-gold-400" />, text: "Free home delivery in Jaunpur city" },
  {
    id: "radius",
    icon: <MapPin className="size-3.5 text-gold-400" />,
    text: `Free delivery up to ${delivery.freeRadiusKm} KM on ₹${delivery.freeRadiusMinOrder.toLocaleString("en-IN")}+*`,
  },
];

function InstagramLink() {
  return (
    <a
      href={instagram}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center justify-center gap-2 text-cream-50 hover:text-gold-200"
    >
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[linear-gradient(45deg,#f58529,#dd2a7b_55%,#8134af)]">
        <InstagramIcon className="size-3 text-white" />
      </span>
      {/* One line on every phone: a little tighter on small screens. */}
      <span className="text-[9px] tracking-[0.03em] whitespace-nowrap min-[360px]:text-[10px] min-[360px]:tracking-[0.06em] sm:text-xs sm:tracking-[0.14em]">
        Follow our Insta page for latest updates &amp; offers
      </span>
      <ChevronRight className="hidden size-3.5 text-gold-400 transition group-hover:translate-x-0.5 sm:block" aria-hidden="true" />
      <span className="sr-only"> (opens Instagram)</span>
    </a>
  );
}

function Rotating({ items, index }: { items: { id: string; node: ReactNode }[]; index: number }) {
  return (
    <div className="grid">
      {items.map((item, i) => (
        <div
          key={item.id}
          inert={i !== index}
          className={cn(
            "col-start-1 row-start-1 flex items-center justify-center gap-2 transition-all duration-500",
            i === index ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
          )}
        >
          {item.node}
        </div>
      ))}
    </div>
  );
}

const noteItems = notes.map((note) => ({
  id: note.id,
  node: (
    <span aria-hidden="true" className="flex items-center gap-2">
      {note.icon}
      {note.text}
    </span>
  ),
}));

/**
 * Slim top bar. The Instagram invite comes first: on phones and tablets every
 * message takes a turn in one line; on laptops the invite stays put and the
 * other messages take turns beside it.
 */
export function AnnouncementBar() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((current) => current + 1), 3800);
    return () => window.clearInterval(id);
  }, []);

  const phoneItems = instagram ? [{ id: "instagram", node: <InstagramLink /> }, ...noteItems] : noteItems;

  return (
    <div className="bg-cocoa-950 text-cream-100">
      <p className="sr-only">{notes.map((note) => note.text).join(". ")}</p>
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-6 px-3 text-[10.5px] font-semibold tracking-[0.12em] uppercase sm:px-8 sm:text-xs sm:tracking-[0.14em]">
        {/* Phones and tablets: one message at a time, starting with Instagram. */}
        <div className="lg:hidden">
          <Rotating items={phoneItems} index={tick % phoneItems.length} />
        </div>
        {/* Laptops: Instagram stays, the rest take turns. */}
        {instagram && (
          <div className="hidden items-center gap-6 lg:flex">
            <InstagramLink />
            <span aria-hidden="true" className="size-1 rounded-full bg-gold-500/60" />
          </div>
        )}
        <div className="hidden lg:block">
          <Rotating items={noteItems} index={tick % noteItems.length} />
        </div>
      </div>
    </div>
  );
}
