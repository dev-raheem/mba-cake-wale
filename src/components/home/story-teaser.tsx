import { ArrowRight, CakeSlice, Heart, Trophy } from "lucide-react";
import { founder } from "@/data/founder-story";
import { siteConfig } from "@/config/site";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { FounderPortrait } from "@/components/story/founder-portrait";
import { LaunchOffer } from "@/components/story/launch-offer";

const highlights = [
  { icon: CakeSlice, text: "All Mithai Cakes, made especially for our seniors" },
  { icon: Heart, text: "Mini & Nano Cakes for couples & best friends" },
  { icon: Trophy, text: "Top 12 customers rewarded every year" },
];

/** Home page: the founder's motive, in short. */
export function StoryTeaser() {
  return (
    <section className="relative overflow-hidden bg-cocoa-900 py-20 text-cream-100 sm:py-28" aria-labelledby="story-teaser-heading">
      <div aria-hidden="true" className="absolute -top-32 -right-32 size-96 rounded-full bg-gold-500/10 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-40 -left-24 size-96 rounded-full bg-orange-500/10 blur-3xl" />
      <Container className="relative grid items-center gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <FounderPortrait tone="dark" />

        <div>
          <p className="gold-divider text-xs font-bold tracking-[0.28em] text-gold-300 uppercase before:hidden">Our Story</p>
          <h2
            id="story-teaser-heading"
            className="mt-4 text-[2.1rem] leading-[1.1] font-medium text-cream-50 sm:text-5xl lg:text-[3.1rem]"
          >
            One simple motive: <span className="text-gold-300 italic">good cakes at a reasonable price for everyone.</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-cream-200/85 sm:text-lg">
            {founder.name} started {siteConfig.name} so that every family in Jaunpur could enjoy fresh, high-quality,
            100% pure veg cakes at a fair price. To let the whole city taste it, our first two outlets opened with these
            prices:
          </p>

          <LaunchOffer tone="light" className="mt-8" />

          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm leading-snug text-cream-100 sm:flex-col sm:gap-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold-500/15 text-gold-300 ring-1 ring-gold-500/30">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="pt-2 sm:pt-0">{text}</span>
              </li>
            ))}
          </ul>

          <ButtonLink href="/our-story" variant="gold" size="lg" className="mt-10 w-full sm:w-auto">
            Read our full story <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
