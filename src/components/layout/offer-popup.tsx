"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Cake, MoonStar, X } from "lucide-react";
import { founder } from "@/data/founder-story";
import { specialOffer } from "@/data/special-offer";
import { whatsappGreetingUrl } from "@/lib/whatsapp";
import { ButtonLink, ExternalButton } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/social-icons";

const STORAGE_KEY = `offer-popup:${specialOffer.id}`;
const DELAY_MS = 1500;

/** Today's date in India, as YYYY-MM-DD. */
function todayInIndia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

function wasDismissed() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberDismissal() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* Private mode: the popup may show again on the next page. */
  }
}

const occasionIcons = { moon: MoonStar, cake: Cake } as const;

/**
 * Special-day offer popup. Opens a moment after the page loads, once per
 * visit, and stops appearing after the offer day ends.
 */
export function OfferPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isOfferDay, setIsOfferDay] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname === "/cart" || pathname.startsWith("/admin")) return;
    const today = todayInIndia();
    if (today > specialOffer.day || wasDismissed()) return;
    const id = window.setTimeout(() => {
      setIsOfferDay(today === specialOffer.day);
      setOpen(true);
    }, DELAY_MS);
    return () => window.clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const dismiss = () => {
      rememberDismissal();
      setOpen(false);
    };
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return dismiss();
      if (event.key !== "Tab" || !dialogRef.current) return;
      // Keep keyboard focus inside the popup.
      const items = dialogRef.current.querySelectorAll<HTMLElement>("a[href], button");
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open]);

  if (!open) return null;

  const close = () => {
    rememberDismissal();
    setOpen(false);
  };
  const { headline, dayLabel } = specialOffer;
  const whatsapp = whatsappGreetingUrl(`the ${dayLabel} offer (${headline.lead.toLowerCase()} ${headline.highlight})`);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
      <div aria-hidden="true" className="absolute inset-0 bg-cocoa-950/70 backdrop-blur-sm motion-safe:animate-fade-in" onClick={close} />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-popup-title"
        aria-describedby="offer-popup-text"
        tabIndex={-1}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-[25rem] overflow-y-auto rounded-[1.75rem] bg-cocoa-900 text-center text-cream-50 shadow-lift ring-1 ring-gold-500/30 outline-none motion-safe:animate-fade-up"
      >
        <div aria-hidden="true" className="bg-pinstripe pointer-events-none absolute inset-0 opacity-70" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-20 size-56 rounded-full bg-gold-500/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-orange-500/15 blur-3xl" />

        <button
          type="button"
          onClick={close}
          aria-label="Close offer"
          className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-white/10 text-cream-100 transition hover:bg-white/20"
        >
          <X className="size-5" aria-hidden="true" />
        </button>

        <div className="relative px-6 pt-9 pb-6 sm:px-8 sm:pt-10">
          <div className="relative mx-auto size-24 sm:size-28">
            {founder.photo ? (
              <Image
                src={founder.photo}
                alt={founder.name}
                fill
                sizes="112px"
                className="rounded-full object-cover ring-4 ring-gold-400/70"
                style={{ objectPosition: founder.photoPosition }}
              />
            ) : (
              <span className="grid size-full place-items-center rounded-full bg-gold-500/15 ring-4 ring-gold-400/70">
                <Cake className="size-10 text-gold-300" aria-hidden="true" />
              </span>
            )}
            <span
              aria-hidden="true"
              className="absolute -right-1 -bottom-1 grid size-9 place-items-center rounded-full bg-gold-500 text-cocoa-950 ring-4 ring-cocoa-900"
            >
              <Cake className="size-4" />
            </span>
          </div>

          <p className="mt-6 text-[11px] font-bold tracking-[0.26em] text-gold-300 uppercase">
            {isOfferDay ? `Today only · ${dayLabel}` : `${dayLabel} · Special day`}
          </p>
          <h2 id="offer-popup-title" className="mt-2.5 text-[2.75rem] leading-none font-medium text-cream-50 sm:text-5xl">
            {headline.lead} <span className="text-gold-300 italic">{headline.highlight}</span>
          </h2>

          <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Occasions">
            {specialOffer.occasions.map((occasion) => {
              const Icon = occasionIcons[occasion.icon];
              return (
                <li
                  key={occasion.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/35 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-cream-100"
                >
                  <Icon className="size-3.5 text-gold-300" aria-hidden="true" />
                  {occasion.label}
                </li>
              );
            })}
          </ul>

          <p id="offer-popup-text" className="mt-5 text-[0.95rem] leading-relaxed text-cream-200/85">
            {specialOffer.text}
          </p>
        </div>

        <div className="relative border-t border-dashed border-gold-500/35 px-6 pt-5 pb-6 sm:px-8">
          <div className="grid gap-2.5">
            {whatsapp && (
              <ExternalButton href={whatsapp} variant="gold" size="lg" onClick={close}>
                <WhatsAppIcon className="size-[18px]" /> Order on WhatsApp
              </ExternalButton>
            )}
            <ButtonLink href="/cakes" variant="light" size="lg" onClick={close}>
              See our cakes <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <p className="mt-4 text-xs text-cream-200/60">{specialOffer.note}</p>
        </div>
      </div>
    </div>
  );
}
