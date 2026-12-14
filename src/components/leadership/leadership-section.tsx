import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { LeadershipGrid } from "./leadership-grid";

export function LeadershipSection({ className = "bg-cream-50" }: { className?: string }) {
  return (
    <section id="leadership" className={`${className} py-20 sm:py-24`} aria-labelledby="leadership-heading">
      <Container>
        <SectionHeading
          eyebrow="Meet Our Leadership"
          title={<span id="leadership-heading">The people behind every celebration</span>}
          description="The team that grew MBA CAKE WALE from a cloud kitchen into two outlets in Jaunpur."
        />
        <div className="mt-14">
          <LeadershipGrid />
        </div>
      </Container>
    </section>
  );
}
