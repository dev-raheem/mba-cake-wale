"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Phone, ShoppingBag, X } from "lucide-react";
import { mainNav, phoneHref, siteConfig } from "@/config/site";
import { useCart, useHydrated } from "@/lib/cart-store";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/components/ui/cn";
import { whatsappGreetingUrl } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { VegMark } from "@/components/ui/veg-mark";
import { AnnouncementBar } from "./announcement-bar";
import { InstallAppButton, InstallBar } from "./install-app";
import { Logo } from "./logo";
import { ShareAppButton } from "./share-button";
import { AccountIconLink, AccountMenuCard, AccountPillLink } from "./account-link";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function CartButton({ onNavigate }: { onNavigate?: () => void }) {
  const { count } = useCart();
  const hydrated = useHydrated();
  const visibleCount = hydrated ? count : 0;
  return (
    <Link
      href="/cart"
      onClick={onNavigate}
      className="relative grid size-11 place-items-center rounded-full text-cocoa-900 transition hover:bg-cream-200"
      aria-label={visibleCount > 0 ? `View cart, ${visibleCount} item${visibleCount === 1 ? "" : "s"}` : "View cart"}
    >
      <ShoppingBag className="size-[22px]" strokeWidth={1.7} />
      {visibleCount > 0 && (
        <span className="absolute top-1 right-0.5 grid min-w-5 place-items-center rounded-full bg-orange-500 px-1 text-[11px] leading-5 font-bold text-white ring-2 ring-cream-50">
          {visibleCount > 99 ? "99+" : visibleCount}
        </span>
      )}
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Move focus into the menu when it opens, and back to the toggle when it closes.
  useEffect(() => {
    if (open) closeButtonRef.current?.focus();
    else if (wasOpen.current) menuButtonRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = original;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const whatsapp = whatsappGreetingUrl();

  return (
    <>
      <InstallBar />
      <AnnouncementBar />

      <header className="sticky top-0 z-50 border-b border-gold-200/50 bg-cream-50/90 backdrop-blur-md supports-[backdrop-filter]:bg-cream-50/90">
        <Container className="flex h-[72px] items-center justify-between gap-4 lg:h-20">
          <Logo />

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {mainNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative rounded-full px-4 py-2 text-[0.92rem] font-semibold transition-colors",
                        "after:absolute after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gold-500 after:transition-transform after:duration-300",
                        active ? "text-cocoa-950 after:scale-x-100" : "text-cocoa-600 hover:text-cocoa-950 hover:after:scale-x-100",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            {/* Phones and tablets have the cart in the bottom bar, so the header offers
                the account (login / my orders) there instead. The smallest phones keep
                only the menu button, which has the account card. */}
            <div className="max-[359px]:hidden lg:hidden">
              <AccountIconLink />
            </div>
            <div className="hidden lg:flex lg:items-center lg:gap-1">
              <AccountPillLink />
              <CartButton />
            </div>
            <div className="hidden sm:block">
              <ButtonLink href="/cakes" size="md">
                Order Now
              </ButtonLink>
            </div>
            <button
              ref={menuButtonRef}
              type="button"
              className="grid size-11 place-items-center rounded-full text-cocoa-900 transition hover:bg-cream-200 xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
            >
              <Menu className="size-6" strokeWidth={1.7} />
            </button>
          </div>
        </Container>

      </header>

      {/* Full-screen mobile menu. Kept outside <header>: its backdrop-filter would
          otherwise become the containing block for this fixed element. */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cn(
          "fixed inset-0 z-[60] flex flex-col bg-cream-50 transition-all duration-300 xl:hidden",
          open ? "visible opacity-100" : "invisible -translate-y-2 opacity-0",
        )}
        inert={!open}
      >
        <Container className="flex h-[72px] shrink-0 items-center justify-between border-b border-gold-200/50">
          <div onClickCapture={close}>
            <Logo />
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="grid size-11 place-items-center rounded-full text-cocoa-900 transition hover:bg-cream-200"
            aria-label="Close menu"
            onClick={close}
          >
            <X className="size-6" strokeWidth={1.7} />
          </button>
        </Container>
        <Container className="flex flex-1 flex-col overflow-y-auto py-6">
          <AccountMenuCard onNavigate={close} />
          <nav aria-label="Mobile" className="mt-5">
            <ul className="divide-y divide-gold-200/60 border-y border-gold-200/60">
              {mainNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between py-4 font-display text-2xl",
                        active ? "text-gold-700" : "text-cocoa-900",
                      )}
                    >
                      {item.label}
                      {active && <span className="size-2 rounded-full bg-gold-500" aria-hidden="true" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="mt-8 grid gap-3">
            <ButtonLink href="/cakes" size="lg" onClick={close}>
              Order Now
            </ButtonLink>
            <ButtonLink href="/cart" size="lg" variant="outline" onClick={close}>
              View Cart
            </ButtonLink>
          </div>
          {(phoneHref || whatsapp) && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              {phoneHref && (
                <a
                  href={phoneHref}
                  className="flex h-13 items-center justify-center gap-2 rounded-full bg-cream-200 text-sm font-semibold text-cocoa-900 transition hover:bg-cream-300"
                >
                  <Phone className="size-4" aria-hidden="true" /> Call us
                </a>
              )}
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-13 items-center justify-center gap-2 rounded-full bg-[#1f8f4e] text-sm font-semibold text-white transition hover:bg-[#1a7a43]"
                >
                  <WhatsAppIcon className="size-4" /> WhatsApp
                </a>
              )}
            </div>
          )}
          <InstallAppButton className="mt-3" />
          <ShareAppButton className="mt-3" />
          <p className="mt-auto flex items-center justify-center gap-2 pt-10 text-center text-xs tracking-[0.2em] text-cocoa-500 uppercase">
            <VegMark label={null} className="size-3.5" />
            100% Pure Veg · Estd. {siteConfig.established} · {siteConfig.city}
          </p>
        </Container>
      </div>
    </>
  );
}
