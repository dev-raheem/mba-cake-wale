import { Hero } from "@/components/home/hero";
import { CategoryStrip } from "@/components/home/category-strip";
import { Bestsellers } from "@/components/home/bestsellers";
import { CollectionsShowcase } from "@/components/home/collections-showcase";
import { HowToOrder } from "@/components/home/how-to-order";
import { StoryTeaser } from "@/components/home/story-teaser";
import { CtaBand } from "@/components/home/cta-band";
import { LeadershipSection } from "@/components/leadership/leadership-section";
import { OutletsSection } from "@/components/outlets/outlets-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoryStrip />
      <Bestsellers />
      <CollectionsShowcase />
      <HowToOrder />
      <StoryTeaser />
      <LeadershipSection />
      <OutletsSection />
      <CtaBand />
    </>
  );
}
