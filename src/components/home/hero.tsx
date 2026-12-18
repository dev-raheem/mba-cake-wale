import Image from "next/image";
import { MapPin, Store, Truck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { mainOutlets } from "@/data/outlets";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { VegMark } from "@/components/ui/veg-mark";
import { HeroArt } from "./hero-art";

export function Hero() {
  const facts = [
    { icon: MapPin, label: `Since ${siteConfig.established} in ${siteConfig.city}` },
    { icon: Truck, label: siteConfig.delivery.shortLabel },
    { icon: Store, label: `${mainOutlets.length} main outlets` },
  ];

  return (
    <section className="relative flex flex-col overflow-hidden bg-cream-100 lg:block" aria-labelledby="hero-heading">
      {/* Art: on top for mobile, right half on desktop */}
      <div className="relative order-first aspect-[4/3] w-full sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-1/2 xl:w-[56%]">
        <HeroArt className="h-full w-full" />
        <div aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-40 bg-gradient-to-r from-cream-100 to-transparent lg:block" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-cream-100 lg:hidden" />
        {siteConfig.logo.src && (
          <Image
            src={siteConfig.logo.medium}
            alt=""
            width={siteConfig.logo.width}
            height={siteConfig.logo.height}
            loading="eager"
            sizes="(min-width: 1024px) 144px, 96px"
            className="absolute top-[7%] left-[5%] size-24 animate-float drop-shadow-[0_14px_22px_rgb(58_36_22/0.35)] sm:size-28 lg:top-[9%] lg:left-[12%] lg:size-36"
          />
        )}
      </div>

      <Container className="relative pt-4 pb-14 lg:flex lg:min-h-[680px] lg:items-center lg:py-20">
        <div className="max-w-xl animate-fade-up lg:max-w-[26rem] xl:max-w-xl">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-bold tracking-[0.24em] text-gold-700 uppercase sm:tracking-[0.3em]">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 py-1.5 pr-3.5 pl-2 tracking-[0.16em] text-[#11743a] shadow-soft ring-1 ring-[#128a3e]/20">
              <VegMark label={null} className="size-4" />
              100% Pure Veg
            </span>
            <span>Estd. {siteConfig.established}</span>
          </p>
          <h1
            id="hero-heading"
            className="mt-5 text-[2.6rem] leading-[1.04] font-medium tracking-tight sm:text-6xl lg:text-[3.4rem] xl:text-[4.2rem]"
          >
            Celebrate Every Moment with <span className="text-gold-600 italic">Something Sweet.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-cocoa-600 sm:text-lg">
            From delightful cakes to delicious cookies and namkeens, discover happiness in every bite with{" "}
            {siteConfig.name}.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <ButtonLink href="/cakes" size="lg">
              ORDER NOW
            </ButtonLink>
            <ButtonLink href="#bestsellers" size="lg" variant="outline">
              EXPLORE OUR CAKES
            </ButtonLink>
          </div>
          <ul className="mt-10 grid gap-3 text-sm font-semibold text-cocoa-700 sm:flex sm:flex-wrap sm:gap-x-6">
            {facts.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-full bg-white/80 text-gold-600 shadow-soft">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
