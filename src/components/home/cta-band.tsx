import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function CtaBand() {
  return (
    <section className="bg-cream-50 pb-20 sm:pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-orange-500 to-orange-600 px-7 py-12 text-center text-white shadow-lift sm:px-12 sm:py-14 md:flex md:items-center md:justify-between md:text-left">
          <div aria-hidden="true" className="absolute -top-16 -left-16 size-56 rounded-full bg-white/10" />
          <div aria-hidden="true" className="absolute -right-10 -bottom-20 size-64 rounded-full bg-gold-300/20" />
          <div className="relative max-w-xl">
            <h2 className="text-3xl font-medium text-white sm:text-4xl">Planning a celebration?</h2>
            <p className="mt-3 text-orange-50/90">
              Designer cakes, photo cakes, bulk and corporate orders: tell us your idea and our team will help you plan it.
            </p>
          </div>
          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row md:mt-0 md:shrink-0">
            <ButtonLink href="/cakes" variant="primary" size="lg">
              Order Now
            </ButtonLink>
            <ButtonLink
              href="/contact"
              size="lg"
              variant="onColor"
            >
              Send an Enquiry <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
