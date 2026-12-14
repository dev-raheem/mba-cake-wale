import { ArrowRight } from "lucide-react";
import { mainOutlets } from "@/data/outlets";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Collaborations } from "./collaborations";
import { OutletCard } from "./outlet-card";

export function OutletsSection({ showLink = true }: { showLink?: boolean }) {
  return (
    <section className="bg-paper py-20 sm:py-24" aria-labelledby="outlets-heading">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow="Our Outlets"
            title={<span id="outlets-heading">Visit us in Jaunpur</span>}
            description="Two MBA CAKE WALE outlets, plus our collaboration partners."
          />
          {showLink && (
            <ButtonLink href="/outlets" variant="outline" className="shrink-0">
              All outlet details <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          )}
        </div>
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {mainOutlets.map((outlet, index) => (
            <li key={outlet.id} id={outlet.id}>
              <OutletCard outlet={outlet} index={index} />
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <Collaborations />
        </div>
      </Container>
    </section>
  );
}
