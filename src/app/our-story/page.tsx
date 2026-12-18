import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Timeline } from "@/components/story/timeline";
import { LeadershipSection } from "@/components/leadership/leadership-section";
import { CtaBand } from "@/components/home/cta-band";
import { FounderStory } from "@/components/story/founder-story";
import { CustomerPromises } from "@/components/story/customer-promises";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Why Sharib Hasan Khan founded MBA CAKE WALE: fresh, 100% pure veg cakes at a fair price for every family in Jaunpur. Our ₹199 and ₹399 inauguration offer, free city delivery, yearly rewards, and the journey from a cloud kitchen to two outlets.",
  alternates: { canonical: "/our-story" },
  openGraph: { url: "/our-story" },
};

export default function OurStoryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our Story"
        crumbs={[{ label: "Our Story" }]}
        title={
          <>
            A sweet journey that began in a <span className="text-gold-600 italic">cloud kitchen</span>
          </>
        }
        description="MBA CAKE WALE was formed as a cloud kitchen in November 2022 with one motive: fresh, 100% pure veg cakes of great quality, at a fair price. Here is why we started, and how we grew with the love of Jaunpur."
      />

      <FounderStory />
      <CustomerPromises />

      <section className="bg-cream-100 py-20 sm:py-24" aria-labelledby="journey-heading">
        <Container className="max-w-5xl">
          <SectionHeading
            eyebrow="2022 – Today"
            title={<span id="journey-heading">The MBA CAKE WALE journey</span>}
          />
          <div className="mt-16">
            <Timeline />
          </div>
        </Container>
      </section>

      <LeadershipSection />
      <CtaBand />
    </>
  );
}
