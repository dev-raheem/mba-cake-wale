import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/components/ui/cn";
import { VegMark } from "@/components/ui/veg-mark";

/**
 * Brand lockup: the official round badge (shown unaltered), the brand name
 * with the pure veg mark beside it, and the tagline underneath.
 */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const { logo } = siteConfig;
  return (
    <Link
      href="/"
      aria-label={`${siteConfig.name}, ${siteConfig.tagline.toLowerCase()}. 100% pure veg. Home`}
      className={cn("group inline-flex min-w-0 shrink-0 items-center gap-2.5 sm:gap-3", className)}
    >
      {logo.src ? (
        <Image
          src={logo.small}
          alt=""
          width={logo.width}
          height={logo.height}
          sizes="64px"
          loading="eager"
          className="size-11 shrink-0 drop-shadow-[0_4px_8px_rgb(58_36_22/0.18)] transition-transform duration-500 group-hover:rotate-[-6deg] sm:size-14"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-full ring-2 ring-offset-2",
            tone === "dark" ? "bg-cocoa-900 ring-gold-400/70 ring-offset-cream-50" : "bg-gold-500 ring-gold-300/50 ring-offset-cocoa-950",
          )}
        >
          <span className={cn("font-display text-[13px] font-semibold tracking-wider", tone === "dark" ? "text-gold-300" : "text-cocoa-950")}>
            MBA
          </span>
        </span>
      )}
      <span className="inline-flex flex-col leading-none">
        <span className="flex items-center gap-1.5 sm:gap-2">
          <span
            className={cn(
              "font-display text-[1.02rem] font-semibold tracking-[0.04em] whitespace-nowrap min-[380px]:text-[1.1rem] sm:text-[1.3rem] sm:tracking-[0.05em]",
              tone === "dark" ? "text-cocoa-900" : "text-cream-50",
            )}
          >
            {siteConfig.name}
          </span>
          <VegMark label={null} className="size-[15px] sm:size-[18px]" />
        </span>
        <span
          className={cn(
            "mt-[5px] block text-[8.4px] font-bold tracking-[0.13em] whitespace-nowrap min-[380px]:text-[9px] sm:mt-1.5 sm:text-[10.5px] sm:tracking-[0.16em]",
            tone === "dark" ? "text-gold-700" : "text-gold-300",
          )}
        >
          {siteConfig.tagline}
        </span>
      </span>
    </Link>
  );
}
