import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "./cn";

type Variant = "primary" | "gold" | "outline" | "ghost" | "light" | "whatsapp" | "onColor";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-wide transition-all duration-300 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2";

const variants: Record<Variant, string> = {
  primary:
    "bg-cocoa-900 text-cream-50 shadow-soft hover:bg-cocoa-800 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-gold-600",
  gold: "bg-gold-500 text-cocoa-950 shadow-gold hover:bg-gold-400 hover:-translate-y-0.5 focus-visible:outline-cocoa-900",
  outline:
    "border border-cocoa-900/20 bg-white/60 text-cocoa-900 backdrop-blur hover:border-gold-500 hover:bg-white hover:text-cocoa-950 focus-visible:outline-gold-600",
  ghost: "text-cocoa-800 hover:bg-cream-200 focus-visible:outline-gold-600",
  light:
    "border border-gold-300/40 bg-white/5 text-cream-50 hover:border-gold-300 hover:bg-white/10 focus-visible:outline-gold-300",
  onColor:
    "border border-white/50 bg-white/10 text-white hover:bg-white hover:text-orange-700 focus-visible:outline-white",
  whatsapp:
    "bg-[#1f8f4e] text-white shadow-soft hover:bg-[#1a7a43] hover:-translate-y-0.5 focus-visible:outline-[#1f8f4e]",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-xs",
  md: "h-11 px-6 text-sm",
  lg: "h-13 px-8 text-sm sm:text-[0.95rem]",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

interface CommonProps {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

export function ButtonLink({
  variant,
  size,
  className,
  children,
  ...props
}: CommonProps & ComponentPropsWithoutRef<typeof Link>) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}

/** For external links (WhatsApp, Google Maps, tel:). Opens in a new tab unless it's tel:/mailto:. */
export function ExternalButton({
  variant,
  size,
  className,
  children,
  href,
  ...props
}: CommonProps & ComponentPropsWithoutRef<"a"> & { href: string }) {
  const sameTab = href.startsWith("tel:") || href.startsWith("mailto:");
  return (
    <a
      href={href}
      className={buttonClasses(variant, size, className)}
      {...(sameTab ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      {...props}
    >
      {children}
    </a>
  );
}

export function Button({
  variant,
  size,
  className,
  children,
  type = "button",
  ...props
}: CommonProps & ComponentPropsWithoutRef<"button">) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </button>
  );
}
