import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/components/ui/cn";

/**
 * Brand logo: the official round badge (shown unaltered) with the brand
 * name beside it for legibility at small sizes.
 */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const { logo } = siteConfig;
  return (
    <Link href="/" aria-label={`${siteConfig.name}, home`} className={cn("group inline-flex shrink-0 items-center gap-3", className)}>
      {logo.src ? (
        <Image
          src={logo.small}
          alt={`${siteConfig.name} logo`}
          width={logo.width}
          height={logo.height}
          sizes="64px"
          loading="eager"
          className="size-12 drop-shadow-[0_4px_8px_rgb(58_36_22/0.18)] transition-transform duration-500 group-hover:rotate-[-6deg] sm:size-14"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "grid size-11 place-items-center rounded-full ring-2 ring-offset-2",
            tone === "dark" ? "bg-cocoa-900 ring-gold-400/70 ring-offset-cream-50" : "bg-gold-500 ring-gold-300/50 ring-offset-cocoa-950",
          )}
        >
          <span className={cn("font-display text-[13px] font-semibold tracking-wider", tone === "dark" ? "text-gold-300" : "text-cocoa-950")}>
            MBA
          </span>
        </span>
      )}
      <span className="leading-none">
        <span
          className={cn(
            "block font-display text-[1.1rem] font-semibold tracking-[0.06em] sm:text-xl",
            tone === "dark" ? "text-cocoa-900" : "text-cream-50",
          )}
        >
          MBA CAKE WALE
        </span>
        <span className={cn("mt-1 block text-[10px] font-bold tracking-[0.34em]", tone === "dark" ? "text-gold-700" : "text-gold-300")}>
          {siteConfig.tagline}
        </span>
      </span>
    </Link>
  );
}
