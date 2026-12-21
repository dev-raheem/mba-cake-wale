"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CakeSlice, House, Phone, ShoppingBag } from "lucide-react";
import { phoneHref } from "@/config/site";
import { useCart, useHydrated } from "@/lib/cart-store";
import { whatsappGreetingUrl } from "@/lib/whatsapp";
import { cn } from "@/components/ui/cn";
import { WhatsAppIcon } from "@/components/ui/social-icons";

const FIELD_SELECTOR = "input:not([type=radio]):not([type=checkbox]), textarea, select, [contenteditable=true]";

function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.matches(FIELD_SELECTOR)) setTyping(true);
    };
    const onFocusOut = () => setTyping(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);
  return typing;
}

function Tab({
  href,
  label,
  icon,
  active,
  external,
  badge,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
  external?: boolean;
  badge?: number;
}) {
  const className = cn(
    "relative flex h-full flex-col items-center justify-center gap-1 text-[10.5px] font-bold tracking-wide transition-colors",
    active ? "text-cocoa-950" : "text-cocoa-500 active:text-cocoa-900",
  );
  const content = (
    <>
      <span className="relative">
        {icon}
        {badge !== undefined && badge > 0 && (
          <span className="absolute -top-1.5 -right-2.5 grid min-w-[18px] place-items-center rounded-full bg-orange-500 px-1 text-[10px] leading-[18px] font-bold text-white ring-2 ring-cream-50">
            {badge > 99 ? "99+" : badge}
          </span>
        )}
      </span>
      {label}
      {active && <span aria-hidden="true" className="absolute top-0 h-0.5 w-8 rounded-full bg-gold-500" />}
    </>
  );
  if (external) {
    return (
      <a href={href} className={className}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={className}>
      {content}
    </Link>
  );
}

/**
 * App-style bottom bar for phones and tablets: Home, Cakes, WhatsApp,
 * Call and Cart are always one thumb-tap away. It steps aside while the
 * visitor is typing in a form, so it never covers the keyboard.
 */
export function MobileActionBar() {
  const pathname = usePathname();
  const typing = useTyping();
  const { count } = useCart();
  const hydrated = useHydrated();
  const whatsapp = whatsappGreetingUrl();
  const cartCount = hydrated ? count : 0;

  // The admin page has its own bottom bar for saving.
  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {/* Keeps the end of the page clear of the bar. */}
      <div aria-hidden="true" className="h-[calc(4.25rem+env(safe-area-inset-bottom))] bg-cocoa-950 lg:hidden" />

      <nav
        aria-label="Quick actions"
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-gold-200/70 bg-cream-50/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_-12px_rgb(58_36_22/0.25)] backdrop-blur-lg transition-transform duration-300 lg:hidden",
          typing && "translate-y-full",
        )}
      >
        <div className="mx-auto grid h-[4.25rem] max-w-xl grid-cols-5 items-stretch px-2">
          <Tab href="/" label="Home" active={pathname === "/"} icon={<House className="size-[22px]" strokeWidth={1.8} />} />
          <Tab
            href="/cakes"
            label="Cakes"
            active={pathname.startsWith("/cakes") || pathname.startsWith("/products")}
            icon={<CakeSlice className="size-[22px]" strokeWidth={1.8} />}
          />
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex flex-col items-center justify-end pb-[13px] text-[10.5px] font-bold tracking-wide text-[#1a7a43]"
            >
              <span className="absolute -top-5 grid size-[3.6rem] place-items-center rounded-full bg-[#1f8f4e] text-white shadow-[0_10px_24px_-8px_rgb(31_143_78/0.7)] ring-[5px] ring-cream-50 transition group-active:scale-95">
                <WhatsAppIcon className="size-7" />
              </span>
              WhatsApp
              <span className="sr-only"> order (opens WhatsApp)</span>
            </a>
          ) : (
            <Tab href="/contact" label="Contact" icon={<Phone className="size-[22px]" strokeWidth={1.8} />} />
          )}
          {phoneHref ? (
            <Tab href={phoneHref} label="Call" external icon={<Phone className="size-[22px]" strokeWidth={1.8} />} />
          ) : (
            <span />
          )}
          <Tab
            href="/cart"
            label="Cart"
            active={pathname === "/cart"}
            badge={cartCount}
            icon={<ShoppingBag className="size-[22px]" strokeWidth={1.8} />}
          />
        </div>
      </nav>
    </>
  );
}
