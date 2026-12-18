"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/components/ui/cn";

/** How fast the strip glides, in CSS pixels per second. */
const SPEED = 34;
/** Quiet time after the visitor lets go of the strip before it glides again. */
const RESUME_AFTER_MS = 2500;
/** First start, once the page has settled. */
const START_AFTER_MS = 900;

/** Phones only (below Tailwind's `sm`), and never when the visitor prefers less motion. */
const MOVING_QUERY = "(max-width: 639.98px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOVING_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(MOVING_QUERY).matches;
const getServerSnapshot = () => false;

interface Marquee {
  setPaused(paused: boolean): void;
  destroy(): void;
}

/**
 * Glides the track right-to-left on the GPU (a transform animation), and hands
 * over to native scrolling the moment the visitor touches, scrolls, hovers or
 * tabs into it, so they can swipe freely. The track holds the items twice
 * (copies marked `data-copy`), so one full set of width `loop` scrolls by and
 * the strip repeats without a seam.
 */
function createMarquee(root: HTMLElement, scroller: HTMLElement, track: HTMLElement, startPaused: boolean): Marquee {
  let animation: Animation | null = null;
  let loop = 0;
  let duration = 0;
  let mode: "auto" | "manual" = "manual";
  let timer: number | undefined;
  let touching = false;
  let hovering = false;
  let keyboardFocus = false;
  let paused = startPaused;
  let visible = true;

  /** Width of one full set of items, including the gap after the last one. */
  const measure = () => {
    const items = track.querySelectorAll<HTMLElement>(":scope > li:not([data-copy])");
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return last.offsetLeft + last.offsetWidth + gap - first.offsetLeft;
  };

  /** How far the animation has moved the track, in pixels. */
  const animatedOffset = () => {
    if (!animation || !duration) return 0;
    const time = Number(animation.currentTime ?? 0);
    return ((time % duration) / duration) * loop;
  };

  const blocked = () => paused || touching || hovering || keyboardFocus;

  const start = (offset: number) => {
    window.clearTimeout(timer);
    if (loop <= 0) return;
    animation?.cancel();
    scroller.scrollLeft = 0;
    animation = track.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-loop}px)` }], {
      duration,
      iterations: Infinity,
    });
    animation.currentTime = ((((offset % loop) + loop) % loop) / loop) * duration;
    if (!visible) animation.pause();
    mode = "auto";
  };

  /** Swap the animated position for the same scroll position, so nothing jumps. */
  const toManual = (extra = 0) => {
    window.clearTimeout(timer);
    if (mode !== "auto") return;
    const offset = animatedOffset() + extra;
    animation?.cancel();
    animation = null;
    mode = "manual";
    scroller.scrollLeft = offset;
  };

  const scheduleResume = (delay = RESUME_AFTER_MS) => {
    window.clearTimeout(timer);
    if (blocked()) return;
    timer = window.setTimeout(() => {
      if (!blocked()) start(scroller.scrollLeft);
    }, delay);
  };

  const onTouchStart = () => {
    touching = true;
    toManual();
  };
  const onTouchEnd = (event: TouchEvent) => {
    if (event.touches.length > 0) return;
    touching = false;
    scheduleResume();
  };
  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "touch") toManual();
  };
  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerType !== "touch") scheduleResume();
  };
  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    hovering = true;
    toManual();
  };
  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    hovering = false;
    scheduleResume();
  };
  const onWheel = () => {
    toManual();
    scheduleResume();
  };
  const onScroll = () => {
    if (mode === "auto") {
      // Our own reset to 0 when the glide starts.
      if (scroller.scrollLeft === 0) return;
      // Scrolled some other way (keyboard, trackpad): continue from what is on screen.
      toManual(scroller.scrollLeft);
    }
    scheduleResume();
  };
  const onFocusIn = (event: FocusEvent) => {
    const target = event.target as HTMLElement;
    // Only keyboard focus pauses here; touch and mouse are handled above.
    let fromKeyboard = false;
    try {
      fromKeyboard = target.matches(":focus-visible");
    } catch {
      fromKeyboard = false;
    }
    if (!fromKeyboard) return;
    keyboardFocus = true;
    toManual();
    target.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  const onFocusOut = (event: FocusEvent) => {
    if (scroller.contains(event.relatedTarget as Node | null)) return;
    keyboardFocus = false;
    scheduleResume();
  };

  loop = measure();
  duration = (loop / SPEED) * 1000;
  // Not enough items to fill the strip: leave it as a normal list.
  if (loop <= scroller.clientWidth) return { setPaused() {}, destroy() {} };

  root.dataset.marquee = "on";

  const passive = { passive: true } as const;
  scroller.addEventListener("touchstart", onTouchStart, passive);
  scroller.addEventListener("touchend", onTouchEnd, passive);
  scroller.addEventListener("touchcancel", onTouchEnd, passive);
  scroller.addEventListener("pointerdown", onPointerDown, passive);
  scroller.addEventListener("pointerup", onPointerUp, passive);
  scroller.addEventListener("pointerenter", onPointerEnter, passive);
  scroller.addEventListener("pointerleave", onPointerLeave, passive);
  scroller.addEventListener("wheel", onWheel, passive);
  scroller.addEventListener("scroll", onScroll, passive);
  scroller.addEventListener("focusin", onFocusIn);
  scroller.addEventListener("focusout", onFocusOut);

  // Rest while the strip is off screen.
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (!animation) return;
    if (visible) animation.play();
    else animation.pause();
  });
  visibility.observe(scroller);

  // Keep the loop exact if the layout changes (e.g. the phone is rotated).
  const resize = new ResizeObserver(() => {
    const previous = loop;
    const next = measure();
    if (next <= 0 || next === previous) return;
    const fraction = previous ? animatedOffset() / previous : 0;
    loop = next;
    duration = (loop / SPEED) * 1000;
    if (mode === "auto") start(fraction * loop);
  });
  resize.observe(track);

  scheduleResume(START_AFTER_MS);

  return {
    setPaused(next) {
      paused = next;
      if (paused) toManual();
      else start(scroller.scrollLeft);
    },
    destroy() {
      window.clearTimeout(timer);
      animation?.cancel();
      animation = null;
      visibility.disconnect();
      resize.disconnect();
      scroller.removeEventListener("touchstart", onTouchStart);
      scroller.removeEventListener("touchend", onTouchEnd);
      scroller.removeEventListener("touchcancel", onTouchEnd);
      scroller.removeEventListener("pointerdown", onPointerDown);
      scroller.removeEventListener("pointerup", onPointerUp);
      scroller.removeEventListener("pointerenter", onPointerEnter);
      scroller.removeEventListener("pointerleave", onPointerLeave);
      scroller.removeEventListener("wheel", onWheel);
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("focusin", onFocusIn);
      scroller.removeEventListener("focusout", onFocusOut);
      delete root.dataset.marquee;
      scroller.scrollLeft = 0;
    },
  };
}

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
    const marquee = createMarquee(root, scroller, track, pausedRef.current);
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
