"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Expand, Pause, Play, X } from "lucide-react";
import type { Memory } from "@/data/memories";
import { cn } from "@/components/ui/cn";
import { createMarquee, type Marquee } from "@/components/ui/marquee-engine";

/** The strips glide on every screen size, unless the visitor prefers less motion. */
const MOVING_QUERY = "(prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOVING_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(MOVING_QUERY).matches;
const getServerSnapshot = () => false;

/** A slight, steady tilt per card, like photos pinned to a board. */
const tilts = ["-rotate-2", "rotate-[1.5deg]", "-rotate-1", "rotate-2", "rotate-[-1.5deg]", "rotate-1"];

type Entry = { memory: Memory; index: number };

function PhotoCard({ entry, copy, onOpen }: { entry: Entry; copy?: boolean; onOpen: (index: number) => void }) {
  const { memory, index } = entry;
  return (
    <li
      data-copy={copy ? "" : undefined}
      aria-hidden={copy || undefined}
      className={cn("shrink-0 snap-center", copy && "hidden group-data-[marquee=on]/row:block")}
    >
      <button
        type="button"
        tabIndex={copy ? -1 : undefined}
        onClick={() => onOpen(index)}
        aria-label={`View photo: ${memory.title}`}
        className={cn(
          "group/card relative block rounded-md bg-white p-2 pb-2.5 text-left shadow-lift ring-1 ring-cocoa-900/5 transition duration-500 sm:p-2.5 sm:pb-3",
          "hover:z-10 hover:-translate-y-1.5 hover:rotate-0 hover:shadow-[0_28px_50px_-20px_rgb(58_36_22/0.45)] focus-visible:rotate-0",
          tilts[index % tilts.length],
        )}
      >
        <span
          className="relative block h-[150px] overflow-hidden rounded-[3px] bg-cream-200 sm:h-[190px] lg:h-[230px]"
          style={{ aspectRatio: `${memory.width} / ${memory.height}` }}
        >
          <Image
            src={memory.thumb}
            alt={copy ? "" : memory.alt}
            width={memory.width}
            height={memory.height}
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover transition duration-700 group-hover/card:scale-[1.04]"
          />
          <span
            aria-hidden="true"
            className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-cocoa-950/55 text-white opacity-0 backdrop-blur transition group-hover/card:opacity-100"
          >
            <Expand className="size-4" />
          </span>
        </span>
        {/* w-0 + min-w-full: the caption wraps to the photo's width instead of widening the card. */}
        <span className="mt-2 block w-0 min-w-full">
          <span className="line-clamp-1 font-display text-[0.92rem] leading-snug text-cocoa-900 italic sm:text-base">
            {memory.title}
          </span>
          <span className="line-clamp-1 text-[11px] font-semibold text-cocoa-500 sm:text-xs">{memory.caption}</span>
        </span>
      </button>
    </li>
  );
}

function PhotoRow({
  entries,
  label,
  reverse,
  moving,
  register,
  onOpen,
}: {
  entries: Entry[];
  label: string;
  reverse?: boolean;
  moving: boolean;
  register: (marquee: Marquee | null) => void;
  onOpen: (index: number) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const scroller = scrollerRef.current;
    const track = trackRef.current;
    if (!moving || !root || !scroller || !track) return;
    const marquee = createMarquee(root, scroller, track, { speed: reverse ? 26 : 30, reverse });
    register(marquee);
    return () => {
      register(null);
      marquee.destroy();
    };
  }, [moving, reverse, register]);

  return (
    <div ref={rootRef} className="group/row">
      <div
        ref={scrollerRef}
        className="no-scrollbar snap-x overflow-x-auto [mask-image:linear-gradient(to_right,transparent,#000_4%,#000_96%,transparent)] group-data-[marquee=on]/row:snap-none"
      >
        <ul ref={trackRef} aria-label={label} className="flex w-max items-start gap-5 px-6 py-5 sm:gap-7 sm:px-10 sm:py-6">
          {entries.map((entry) => (
            <PhotoCard key={entry.memory.id} entry={entry} onOpen={onOpen} />
          ))}
          {entries.map((entry) => (
            <PhotoCard key={`${entry.memory.id}-copy`} entry={entry} copy onOpen={onOpen} />
          ))}
        </ul>
      </div>
    </div>
  );
}

function Lightbox({ memories, index, onChange, onClose }: { memories: Memory[]; index: number; onChange: (index: number) => void; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  /** Set when a pointer gesture was a swipe, so its click doesn't also close the viewer. */
  const swiped = useRef(false);
  const memory = memories[index];
  const count = memories.length;
  const go = useCallback((step: number) => onChange((index + step + count) % count), [index, count, onChange]);

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "Tab" && dialogRef.current) {
        // Keep keyboard focus inside the viewer.
        const items = dialogRef.current.querySelectorAll<HTMLElement>("button");
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  // Load the neighbours, so swiping feels instant.
  useEffect(() => {
    for (const step of [1, -1]) {
      const next = memories[(index + step + count) % count];
      if (next) new window.Image().src = next.full;
    }
  }, [index, count, memories]);

  if (!memory) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Our memories"
      tabIndex={-1}
      className="fixed inset-0 z-[80] flex touch-pan-y touch-pinch-zoom flex-col bg-cocoa-950/95 text-cream-50 outline-none backdrop-blur-sm motion-safe:animate-fade-in"
      onPointerDown={(event) => {
        swipeStart.current = { x: event.clientX, y: event.clientY };
        swiped.current = false;
      }}
      onPointerUp={(event) => {
        const start = swipeStart.current;
        swipeStart.current = null;
        if (!start) return;
        const dx = event.clientX - start.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
          swiped.current = true;
          go(dx < 0 ? 1 : -1);
        }
      }}
    >
      <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6">
        <p className="text-sm font-semibold text-cream-200/80 tabular-nums" aria-live="polite">
          {index + 1} / {count}
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-4 sm:px-20"
        onClick={(event) => {
          if (swiped.current) swiped.current = false;
          else if (event.target === event.currentTarget) onClose();
        }}
      >
        <figure key={memory.id} className="flex max-h-full flex-col items-center motion-safe:animate-fade-in">
          <Image
            src={memory.full}
            alt={memory.alt}
            width={memory.width}
            height={memory.height}
            draggable={false}
            className="max-h-[calc(100dvh-12rem)] w-auto max-w-full rounded-xl object-contain shadow-2xl select-none"
          />
          <figcaption className="mt-4 text-center">
            <span className="block font-display text-xl text-cream-50 italic sm:text-2xl">{memory.title}</span>
            <span className="mt-1 block text-sm text-cream-200/70">{memory.caption}</span>
          </figcaption>
        </figure>

        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous photo"
          className="absolute top-1/2 left-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 sm:grid"
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next photo"
          className="absolute top-1/2 right-3 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 sm:grid"
        >
          <ChevronRight className="size-6" aria-hidden="true" />
        </button>
      </div>

      {/* Phones: big thumb-friendly arrows at the bottom (swiping works too). */}
      <div className="flex items-center justify-center gap-4 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:hidden">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous photo"
          className="grid size-12 place-items-center rounded-full bg-white/10 active:bg-white/20"
        >
          <ChevronLeft className="size-6" aria-hidden="true" />
        </button>
        <span className="text-xs text-cream-200/60">Swipe for more</span>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next photo"
          className="grid size-12 place-items-center rounded-full bg-white/10 active:bg-white/20"
        >
          <ChevronRight className="size-6" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/**
 * Two rows of photos gliding in opposite directions. Visitors can swipe a
 * row by hand, pause both, or tap a photo to see it full screen.
 */
export function MemoriesStrip({ memories }: { memories: Memory[] }) {
  const moving = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const marquees = useRef<[Marquee | null, Marquee | null]>([null, null]);
  const pausedRef = useRef(false);

  const registerTop = useCallback((marquee: Marquee | null) => {
    marquees.current[0] = marquee;
    if (marquee && pausedRef.current) marquee.setPaused(true);
  }, []);
  const registerBottom = useCallback((marquee: Marquee | null) => {
    marquees.current[1] = marquee;
    if (marquee && pausedRef.current) marquee.setPaused(true);
  }, []);

  const setAllPaused = (next: boolean) => marquees.current.forEach((marquee) => marquee?.setPaused(next));

  const toggle = () => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    setAllPaused(next);
  };

  const openPhoto = (index: number) => {
    setOpen(index);
    setAllPaused(true);
  };
  const close = useCallback(() => {
    setOpen(null);
    marquees.current.forEach((marquee) => marquee?.setPaused(pausedRef.current));
  }, []);

  const all = memories.map((memory, index) => ({ memory, index }));
  const half = Math.ceil(all.length / 2);
  // The second row starts halfway through, so the two rows never show the same photo side by side.
  const bottom = [...all.slice(half), ...all.slice(0, half)];

  return (
    <div className="relative">
      <PhotoRow entries={all} label="Memories, first row" moving={moving} register={registerTop} onOpen={openPhoto} />
      <PhotoRow entries={bottom} label="Memories, second row" reverse moving={moving} register={registerBottom} onOpen={openPhoto} />

      {moving && (
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? "Play the moving photos" : "Pause the moving photos"}
          className="absolute right-4 -bottom-3 grid size-9 place-items-center rounded-full bg-white text-cocoa-500 shadow-soft ring-1 ring-gold-200 transition hover:text-cocoa-900 sm:right-10"
        >
          {paused ? <Play className="size-4" aria-hidden="true" /> : <Pause className="size-4" aria-hidden="true" />}
        </button>
      )}

      {open !== null && <Lightbox memories={memories} index={open} onChange={setOpen} onClose={close} />}
    </div>
  );
}
