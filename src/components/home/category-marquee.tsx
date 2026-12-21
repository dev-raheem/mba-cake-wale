"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { createMarquee, type Marquee } from "@/components/ui/marquee-engine";

/** Phones only (below Tailwind's `sm`), and never when the visitor prefers less motion. */
const MOVING_QUERY = "(max-width: 639.98px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOVING_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(MOVING_QUERY).matches;
const getServerSnapshot = () => false;

/**
 * The home page category strip. On phones it glides on its own (and still
 * swipes by hand); on larger screens the items sit in a grid.
 */
export function CategoryMarquee({
  children,
  label,
  className,
  trackClassName,
}: {
  children: ReactNode;
  label: string;
  className?: string;
  trackClassName?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const marqueeRef = useRef<Marquee | null>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const moving = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    const root = rootRef.current;
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!moving || !root || !scroller || !track) return;
    const marquee = createMarquee(root, scroller, track, { paused: pausedRef.current });
    marqueeRef.current = marquee;
    return () => {
      marquee.destroy();
      marqueeRef.current = null;
    };
  }, [moving]);

  const toggle = () => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    marqueeRef.current?.setPaused(next);
  };

  return (
    <div ref={rootRef} className={cn("group/strip relative", className)}>
      <div
        ref={scrollerRef}
        className={cn(
          "no-scrollbar snap-x scroll-px-4 overflow-x-auto group-data-[marquee=on]/strip:snap-none sm:overflow-visible",
          // Soft fade at both edges on phones.
          "max-sm:[mask-image:linear-gradient(to_right,transparent,#000_5%,#000_95%,transparent)]",
        )}
      >
        <ul ref={trackRef} aria-label={label} className={trackClassName}>
          {children}
        </ul>
      </div>
      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? "Play the moving category strip" : "Pause the moving category strip"}
        className="absolute -bottom-9 right-4 hidden size-8 place-items-center rounded-full bg-white text-cocoa-500 ring-1 ring-gold-200 transition hover:text-cocoa-900 max-sm:group-data-[marquee=on]/strip:grid"
      >
        {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
      </button>
    </div>
  );
}
