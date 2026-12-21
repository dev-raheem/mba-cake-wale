/**
 * The engine behind the site's auto-gliding strips (cake categories on phones,
 * memories on the home page). Framework-free: it animates a track element and
 * hands over to native scrolling when the visitor touches it.
 */

/** Default glide speed, in CSS pixels per second. */
const DEFAULT_SPEED = 34;
/** Quiet time after the visitor lets go of the strip before it glides again. */
const RESUME_AFTER_MS = 2500;
/** First start, once the page has settled. */
const START_AFTER_MS = 900;

export interface MarqueeOptions {
  /** Start paused (the visitor pressed pause earlier). */
  paused?: boolean;
  /** CSS pixels per second. */
  speed?: number;
  /** Glide left-to-right instead of right-to-left. */
  reverse?: boolean;
}

export interface Marquee {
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
export function createMarquee(
  root: HTMLElement,
  scroller: HTMLElement,
  track: HTMLElement,
  { paused: startPaused = false, speed = DEFAULT_SPEED, reverse = false }: MarqueeOptions = {},
): Marquee {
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

  /** An offset folded into one loop, [0, loop). */
  const fold = (offset: number) => (loop > 0 ? ((offset % loop) + loop) % loop : 0);

  /**
   * How far the animation has moved the track, as the matching scroll
   * position. Reversed strips run from -loop to 0, so their offset counts down.
   */
  const animatedOffset = () => {
    if (!animation || !duration) return 0;
    const progress = (Number(animation.currentTime ?? 0) % duration) / duration;
    return reverse ? fold(loop * (1 - progress)) : progress * loop;
  };

  const blocked = () => paused || touching || hovering || keyboardFocus;

  const start = (offset: number) => {
    window.clearTimeout(timer);
    if (loop <= 0) return;
    animation?.cancel();
    scroller.scrollLeft = 0;
    const frames = [{ transform: "translateX(0)" }, { transform: `translateX(${-loop}px)` }];
    animation = track.animate(reverse ? frames.reverse() : frames, { duration, iterations: Infinity });
    const folded = fold(offset) / loop;
    animation.currentTime = (reverse ? (folded === 0 ? 0 : 1 - folded) : folded) * duration;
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
  duration = (loop / speed) * 1000;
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
    duration = (loop / speed) * 1000;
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
