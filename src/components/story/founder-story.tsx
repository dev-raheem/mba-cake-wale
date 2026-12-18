import { founderStory } from "@/data/founder-story";
import { Container } from "@/components/ui/container";
import { FounderPortrait } from "./founder-portrait";
import { LaunchOffer } from "./launch-offer";

/** Our Story page: the founder's motive, in full. */
export function FounderStory() {
  return (
    <section className="relative overflow-hidden bg-cream-50 py-20 sm:py-28" aria-labelledby="founder-heading">
      <div aria-hidden="true" className="absolute top-40 -left-40 size-[28rem] rounded-full bg-gold-100/70 blur-3xl" />
      <Container className="relative grid items-center gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <FounderPortrait />

        <div>
          <p className="gold-divider text-xs font-bold tracking-[0.28em] text-gold-700 uppercase before:hidden">
            {founderStory.eyebrow}
          </p>
          <h2 id="founder-heading" className="mt-4 text-[2.15rem] leading-[1.08] font-medium sm:text-5xl lg:text-[3.3rem]">
            {founderStory.title.lead} <span className="text-gold-600 italic">{founderStory.title.highlight}</span>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-cocoa-800 sm:text-xl">{founderStory.lead}</p>
          {founderStory.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-4 leading-relaxed text-cocoa-600 sm:text-[1.05rem]">
              {paragraph}
            </p>
          ))}

          <LaunchOffer className="mt-9" />

          <p className="mt-9 flex flex-wrap gap-x-3 gap-y-1 font-display text-2xl text-cocoa-900 italic sm:text-[1.7rem]">
            {founderStory.motto.map((word, index) => (
              <span key={word} className={index % 2 === 1 ? "text-gold-600" : undefined}>
                {word}
              </span>
            ))}
          </p>
        </div>
      </Container>
    </section>
  );
}
