import { launchOffer } from "@/data/founder-story";
import { cn } from "@/components/ui/cn";

/** The inauguration prices at our 1st and 2nd outlets, styled as a ticket. */
export function LaunchOffer({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl shadow-lift",
        dark ? "bg-cocoa-900 text-cream-50" : "bg-cream-50 text-cocoa-900 ring-1 ring-gold-300/60",
        className,
      )}
    >
      {dark && <div aria-hidden="true" className="bg-pinstripe absolute inset-0 opacity-70" />}
      <div aria-hidden="true" className="absolute -top-16 -right-16 size-44 rounded-full bg-gold-500/15 blur-2xl" />

      <div
        className={cn(
          "relative flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-dashed px-5 py-4 sm:px-7",
          dark ? "border-gold-500/35" : "border-gold-400/60",
        )}
      >
        <p className={cn("text-[11px] font-bold tracking-[0.24em] uppercase", dark ? "text-gold-300" : "text-gold-700")}>
          {launchOffer.label}
        </p>
        <p
          className={cn(
            "rounded-full px-3 py-1 text-[11px] font-bold tracking-wide",
            dark ? "bg-gold-500/15 text-gold-200" : "bg-gold-100 text-gold-800",
          )}
        >
          {launchOffer.tag}
        </p>
      </div>

      <dl className={cn("relative grid grid-cols-2 divide-x divide-dashed", dark ? "divide-gold-500/35" : "divide-gold-400/60")}>
        {launchOffer.prices.map((price) => (
          <div key={price.amount} className="flex flex-col-reverse items-center px-3 py-6 text-center sm:py-8">
            <dt className={cn("mt-2 text-sm font-semibold", dark ? "text-cream-200/85" : "text-cocoa-600")}>{price.weight}</dt>
            <dd
              className={cn(
                "font-display text-[3.1rem] leading-none font-medium tracking-tight sm:text-6xl",
                dark ? "text-gold-300" : "text-cocoa-900",
              )}
            >
              {price.amount}
            </dd>
          </div>
        ))}
      </dl>

      <p
        className={cn(
          "relative border-t border-dashed px-5 py-3.5 text-center text-xs leading-relaxed sm:px-7",
          dark ? "border-gold-500/35 text-cream-200/70" : "border-gold-400/60 text-cocoa-500",
        )}
      >
        {launchOffer.note}
      </p>
    </div>
  );
}
