import Image from "next/image";
import { founder } from "@/data/founder-story";
import { siteConfig } from "@/config/site";
import { cn } from "@/components/ui/cn";

/** The founder's photo in a framed card with a name plate. */
export function FounderPortrait({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const photo = founder.featurePhoto ?? founder.photo;
  return (
    <figure className={cn("relative mx-auto w-full max-w-[22rem] pb-8 sm:max-w-[26rem]", className)}>
      {/* Offset gold frame */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 bottom-8 translate-x-3 translate-y-3 rounded-[2rem] border sm:translate-x-5 sm:translate-y-5",
          tone === "dark" ? "border-gold-400/40" : "border-gold-400/70",
        )}
      />
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-cream-300 shadow-lift ring-1 ring-gold-300/50">
        {photo && (
          <Image
            src={photo}
            alt={`${founder.name}, ${founder.role} of ${siteConfig.name}`}
            fill
            sizes="(min-width: 640px) 416px, 88vw"
            className="object-cover"
            style={{ objectPosition: "58% 0%" }}
          />
        )}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-cocoa-950/45 to-transparent" />
      </div>

      <figcaption className="absolute inset-x-6 bottom-0 rounded-2xl bg-white/95 px-5 py-4 text-center shadow-lift ring-1 ring-gold-200/80 backdrop-blur sm:inset-x-10">
        <p className="font-display text-xl leading-tight font-medium text-cocoa-900 sm:text-2xl">{founder.name}</p>
        <p className="mt-2 text-[11px] font-bold tracking-[0.24em] text-gold-700 uppercase sm:text-xs">Founder & CEO</p>
        <p className="mt-1 text-[10.5px] font-semibold tracking-[0.22em] text-cocoa-500 uppercase sm:text-[11px]">
          {siteConfig.name}
        </p>
      </figcaption>
    </figure>
  );
}
