"use client";

import { useEffect, useState } from "react";
import { MapPin, Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { cn } from "@/components/ui/cn";
import { VegMark } from "@/components/ui/veg-mark";

const { delivery } = siteConfig;

const messages = [
  { id: "veg", icon: <VegMark label={null} className="size-3.5" />, text: "100% Pure Veg · Baked fresh" },
  { id: "city", icon: <Truck className="size-3.5 text-gold-400" />, text: "Free home delivery in Jaunpur city" },
  {
    id: "radius",
    icon: <MapPin className="size-3.5 text-gold-400" />,
    text: `Free delivery up to ${delivery.freeRadiusKm} KM on ₹${delivery.freeRadiusMinOrder.toLocaleString("en-IN")}+*`,
  },
];

/**
 * Slim top bar. On phones and tablets the messages take turns in one line;
 * on wide laptops they sit side by side.
 */
export function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setIndex((current) => (current + 1) % messages.length), 3600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="bg-cocoa-950 text-cream-100">
      <p className="sr-only">{messages.map((message) => message.text).join(". ")}</p>
      <div
        aria-hidden="true"
        className="mx-auto flex h-9 max-w-7xl items-center justify-center px-5 text-[10.5px] font-semibold tracking-[0.12em] uppercase sm:px-8 sm:text-xs sm:tracking-[0.14em]"
      >
        {/* Rotating, below xl */}
        <div className="grid xl:hidden">
          {messages.map((message, i) => (
            <span
              key={message.id}
              className={cn(
                "col-start-1 row-start-1 flex items-center justify-center gap-2 transition-all duration-500",
                i === index ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
              )}
            >
              {message.icon}
              {message.text}
            </span>
          ))}
        </div>
        {/* All at once, xl and up */}
        <div className="hidden items-center gap-6 xl:flex">
          {messages.map((message, i) => (
            <span key={message.id} className="flex items-center gap-2">
              {i > 0 && <span className="mr-4 size-1 rounded-full bg-gold-500/60" />}
              {message.icon}
              {message.text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
