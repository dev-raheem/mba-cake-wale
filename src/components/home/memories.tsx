import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { memories } from "@/data/memories";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { InstagramIcon } from "@/components/ui/social-icons";
import { MemoriesStrip } from "./memories-strip";

/** Home page: real photos from our journey, gliding in two rows. */
export function Memories() {
  const instagram = siteConfig.social.instagram;
  return (
    <section
      id="memories"
      className="relative overflow-hidden bg-[linear-gradient(180deg,var(--color-cream-50)_0%,#fdf0ee_55%,var(--color-cream-50)_100%)] py-20 sm:py-24"
      aria-labelledby="memories-heading"
    >
      <div aria-hidden="true" className="absolute -top-24 -left-24 size-80 rounded-full bg-gold-200/40 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-0 size-80 rounded-full bg-[#f6c1c9]/40 blur-3xl" />

      <Container className="relative">
        <SectionHeading
          eyebrow="Our Memories"
          title={
            <span id="memories-heading">
              Sweet moments, <span className="text-gold-700 italic">shared with Jaunpur</span>
            </span>
          }
          description={`From the day we opened our doors to every celebration since: thank you for being part of the ${siteConfig.name} family.`}
        />
      </Container>

      <div className="relative mt-10 sm:mt-12">
        <MemoriesStrip memories={memories} />
      </div>

      <Container className="relative mt-10 flex flex-col items-center gap-3 text-center sm:mt-12">
        <p className="text-sm text-cocoa-600">Tap any photo to see it big. More moments and our latest offers are on Instagram.</p>
        <div className="mt-2 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          {instagram && (
            <a
              href={instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-[linear-gradient(90deg,#f58529,#dd2a7b_50%,#8134af)] px-7 text-sm font-bold text-white shadow-[0_12px_28px_-12px_rgb(221_42_123/0.7)] transition hover:brightness-110"
            >
              <InstagramIcon className="size-5" />
              Follow {siteConfig.instagramHandle}
              <span className="sr-only"> on Instagram (opens in a new tab)</span>
            </a>
          )}
          <ButtonLink href="/cakes" size="lg">
            Order your cake <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
