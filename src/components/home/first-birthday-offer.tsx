import { ArrowRight, Baby, Palette, Weight } from "lucide-react";
import { firstBirthdayOffer } from "@/data/founder-story";
import { whatsappGreetingUrl } from "@/lib/whatsapp";
import { ButtonLink, ExternalButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { WhatsAppIcon } from "@/components/ui/social-icons";

const conditionIcons = { baby: Baby, palette: Palette, weight: Weight } as const;

/** A striped "1" birthday candle on a gold cake stand, with confetti. */
function FirstCandle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 220" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="fbo-glow">
          <stop offset="0" stopColor="#ffd88a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffd88a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fbo-flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="0.55" stopColor="#f6a23c" />
          <stop offset="1" stopColor="#e0602a" />
        </linearGradient>
        <pattern id="fbo-stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <rect width="14" height="14" fill="#f4a9b8" />
          <rect width="6" height="14" fill="#fff6f4" />
        </pattern>
        <linearGradient id="fbo-stand" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a77d20" />
          <stop offset="0.5" stopColor="#e2c475" />
          <stop offset="1" stopColor="#a77d20" />
        </linearGradient>
      </defs>

      {/* Confetti */}
      <circle cx="18" cy="60" r="4" fill="#c69a2c" />
      <circle cx="124" cy="96" r="3.5" fill="#e07436" />
      <circle cx="112" cy="30" r="3" fill="#f4a9b8" />
      <rect x="20" y="128" width="9" height="4" rx="2" fill="#f4a9b8" transform="rotate(-30 24 130)" />
      <rect x="114" y="150" width="9" height="4" rx="2" fill="#c69a2c" transform="rotate(40 118 152)" />
      <path d="M26 20l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" fill="#e2c475" />

      {/* Flame */}
      <circle cx="74" cy="34" r="30" fill="url(#fbo-glow)" />
      <path d="M74 10c9 13 13 22 9 32-3 7-15 7-18 0-4-10 0-19 9-32z" fill="url(#fbo-flame)" />
      <path d="M74 28c4 6 5 10 3 14-1.5 3-4.5 3-6 0-2-4-1-8 3-14z" fill="#fff7d6" />
      <rect x="73" y="48" width="2.4" height="12" rx="1.2" fill="#5a3a22" />

      {/* The "1" */}
      <path
        d="M62 64h24v124H62V98L44 110V86z"
        fill="url(#fbo-stripes)"
        stroke="#f4a9b8"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      <rect x="67" y="72" width="4" height="108" rx="2" fill="#ffffff" opacity="0.55" />

      {/* Cake stand */}
      <ellipse cx="74" cy="196" rx="52" ry="10" fill="url(#fbo-stand)" />
      <ellipse cx="74" cy="192" rx="48" ry="7" fill="#efdcaa" />
      <path d="M64 204h20l6 12H58z" fill="#a77d20" />
    </svg>
  );
}

/** Home page: our standing offer for a baby's first birthday. */
export function FirstBirthdayOffer() {
  const offer = firstBirthdayOffer;
  const whatsapp = whatsappGreetingUrl(
    `the First Birthday Offer (flat 20% off on a customised cake of 2 kg or more for my baby's 1st birthday)`,
  );

  return (
    <section className="bg-cream-100 pb-16 sm:pb-20" aria-labelledby="first-birthday-heading">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#fdeceb] via-[#fff7f2] to-[#fbe4d8] shadow-soft ring-1 ring-[#f1cfc6]">
          <div aria-hidden="true" className="absolute -top-24 -right-24 size-72 rounded-full bg-gold-300/25 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-28 -left-20 size-72 rounded-full bg-[#f4a9b8]/25 blur-3xl" />

          <div className="relative grid items-center gap-8 px-6 py-10 text-center sm:px-10 sm:py-12 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12 md:text-left lg:px-14">
            {/* Art + discount seal */}
            <div className="relative mx-auto w-40 sm:w-52 lg:w-56">
              <FirstCandle className="h-auto w-full" />
              <div className="absolute -right-6 bottom-8 grid size-[6.5rem] rotate-[-8deg] place-items-center rounded-full bg-cocoa-900 text-center text-cream-50 shadow-lift ring-4 ring-white sm:-right-8 sm:size-28">
                <span className="flex flex-col items-center leading-none">
                  <span className="text-[10px] font-bold tracking-[0.2em] text-gold-300 uppercase">Flat</span>
                  <span className="mt-1 font-display text-[2.1rem] font-medium text-gold-300 sm:text-[2.4rem]">20%</span>
                  <span className="mt-1 text-[10px] font-bold tracking-[0.3em] uppercase">Off</span>
                </span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold tracking-[0.28em] text-orange-700 uppercase">{offer.eyebrow}</p>
              <h2
                id="first-birthday-heading"
                className="mt-3 text-[2rem] leading-[1.1] font-medium sm:text-4xl lg:text-[2.75rem]"
              >
                <span className="text-gold-600 italic">{offer.title.lead}</span> {offer.title.rest}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-cocoa-600 max-md:mx-auto sm:text-lg">
                {offer.text}
              </p>

              <ul className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start" aria-label="Offer conditions">
                {offer.conditions.map((condition) => {
                  const Icon = conditionIcons[condition.icon];
                  return (
                    <li
                      key={condition.label}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1.5 text-[13px] font-semibold text-cocoa-800 shadow-soft ring-1 ring-[#f1cfc6] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-sm"
                    >
                      <Icon className="size-3.5 text-orange-600 sm:size-4" aria-hidden="true" />
                      {condition.label}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
                {whatsapp && (
                  <ExternalButton href={whatsapp} variant="whatsapp" size="lg" className="max-sm:w-full">
                    <WhatsAppIcon className="size-[18px]" /> Plan the cake on WhatsApp
                  </ExternalButton>
                )}
                <ButtonLink href="/cakes?category=birthday" variant="outline" size="lg" className="max-sm:w-full">
                  See birthday cakes <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
