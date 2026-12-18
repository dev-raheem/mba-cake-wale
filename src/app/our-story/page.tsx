import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Timeline } from "@/components/story/timeline";
import { LeadershipSection } from "@/components/leadership/leadership-section";
import { CtaBand } from "@/components/home/cta-band";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Formed as a cloud kitchen in November 2022, now two outlets in Jaunpur: the journey of MBA CAKE WALE, its founders, and its Mehman Nawazi and Mr. Cookie ranges.",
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
        description="MBA CAKE WALE was formed as a cloud kitchen, with Sharib Hasan Khan and Adarsh Kumar Singh offering free home delivery up to 12 KM. Here is how it grew, step by step, with the love of Jaunpur."
      />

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
