import { Baby, BadgePercent, CakeSlice, CloudRain, Heart, MapPin, PartyPopper, Trophy, Truck, UsersRound, type LucideIcon } from "lucide-react";
import { promiseGroups, topTwelve, type PromiseIcon } from "@/data/founder-story";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const icons: Record<PromiseIcon, LucideIcon> = {
  mithai: CakeSlice,
  mini: Heart,
  city: Truck,
  radius: MapPin,
  weather: CloudRain,
  discount: BadgePercent,
  occasion: PartyPopper,
  baby: Baby,
};

/** Twelve gold dots around the number, like the hours on a clock. */
function TwelveDial() {
  return (
    <div aria-hidden="true" className="relative grid size-40 shrink-0 place-items-center sm:size-48">
      <div className="absolute inset-0 rounded-full border border-gold-500/25" />
      {Array.from({ length: 12 }, (_, i) => (
        <span
          key={i}
          className="absolute top-1/2 left-1/2 -mt-[3px] -ml-[3px] size-1.5 rounded-full bg-gold-400"
          style={{ transform: `rotate(${i * 30}deg) translateY(calc(-1 * var(--dial-r)))` }}
        />
      ))}
      <span className="flex flex-col items-center">
        <Trophy className="size-6 text-gold-300 sm:size-7" />
        <span className="font-display text-7xl leading-none font-medium text-gold-300 sm:text-8xl">12</span>
      </span>
    </div>
  );
}

export function CustomerPromises() {
  return (
    <section className="bg-paper py-20 sm:py-28" aria-labelledby="promises-heading">
      <Container>
        <SectionHeading
          eyebrow="Our Promise to Jaunpur"
          title={
            <span id="promises-heading">
              More than cakes: <span className="text-gold-600 italic">a promise to every customer</span>
            </span>
          }
          description="Fresh, 100% pure veg cakes are only the beginning. This is how we take care of the people who choose us."
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-3 lg:gap-6">
          {promiseGroups.map((group) => (
            <div key={group.id} className="rounded-[1.75rem] bg-white p-6 shadow-soft ring-1 ring-gold-200/60 sm:p-8">
              <h3 className="font-sans text-xs font-bold tracking-[0.24em] text-gold-700 uppercase">{group.title}</h3>
              <ul className="mt-6 space-y-6">
                {group.promises.map((promise) => {
                  const Icon = icons[promise.icon];
                  return (
                    <li key={promise.title} className="flex gap-4">
                      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-cocoa-900 text-gold-300">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display text-lg leading-snug font-medium text-cocoa-900 sm:text-xl">{promise.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-cocoa-600">{promise.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="relative mt-5 overflow-hidden rounded-[1.75rem] bg-cocoa-900 text-cream-100 shadow-lift lg:mt-6">
          <div aria-hidden="true" className="bg-pinstripe absolute inset-0" />
          <div aria-hidden="true" className="absolute -right-24 -bottom-24 size-80 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="relative flex flex-col items-center gap-8 px-6 py-10 text-center [--dial-r:4.6rem] sm:px-10 sm:py-12 sm:[--dial-r:5.6rem] md:flex-row md:gap-12 md:text-left lg:px-14">
            <TwelveDial />
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.28em] text-gold-300 uppercase">{topTwelve.eyebrow}</p>
              <h3 className="mt-3 text-3xl leading-tight font-medium text-cream-50 sm:text-4xl">{topTwelve.title}</h3>
              <p className="mt-4 text-base leading-relaxed text-cream-200/85 sm:text-lg">{topTwelve.text}</p>
              <p className="mt-5 inline-flex items-start gap-3 rounded-2xl border border-gold-500/25 bg-white/[0.04] px-4 py-3 text-left text-sm leading-relaxed text-cream-100">
                <UsersRound className="mt-0.5 size-4 shrink-0 text-gold-300" aria-hidden="true" />
                {topTwelve.referral}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
