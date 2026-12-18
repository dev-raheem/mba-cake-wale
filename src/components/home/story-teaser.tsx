import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const highlights = [
  { date: "Nov 2022", text: "Formed as a cloud kitchen" },
  { date: "Mar 2023", text: "“MBA CAKE WALE” registered" },
  { date: "26 Jun 2023", text: "First main outlet, Jaunpur" },
  { date: "13 Apr 2025", text: "Second main outlet opens" },
];

export function StoryTeaser() {
  return (
    <section className="relative overflow-hidden bg-cocoa-900 py-20 text-cream-100 sm:py-24" aria-labelledby="story-teaser-heading">
      <div aria-hidden="true" className="absolute -top-32 -right-32 size-96 rounded-full bg-gold-500/10 blur-3xl" />
      <Container className="relative grid items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            tone="light"
            eyebrow="Our Story"
            title={
              <span id="story-teaser-heading">
                From a cloud kitchen to <span className="text-gold-300 italic">two outlets in Jaunpur</span>
              </span>
            }
            description="MBA CAKE WALE was formed as a cloud kitchen in November 2022 with a simple promise: fresh cakes, with free home delivery up to 12 KM (T&C applied). Today MBA CAKE WALE bakes celebration cakes, Mithai Cakes, cookies and namkeens for families across Jaunpur."
          />
          <ButtonLink href="/our-story" variant="gold" className="mt-8">
            Read our story <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
        <ol className="relative grid gap-4 sm:grid-cols-2">
          {highlights.map((item) => (
            <li key={item.date} className="rounded-3xl border border-gold-500/20 bg-white/[0.04] p-6 backdrop-blur">
              <p className="font-display text-3xl text-gold-300">{item.date}</p>
              <p className="mt-2 text-sm text-cream-200/80">{item.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
