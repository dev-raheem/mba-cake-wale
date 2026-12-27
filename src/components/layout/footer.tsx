import Link from "next/link";
import { MapPin, Navigation, Phone, Mail } from "lucide-react";
import { isWhatsAppConfigured, mainNav, phoneHref, siteConfig, socialLinks } from "@/config/site";
import { collections } from "@/data/products";
import { collaborationOutlets, formatOutletAddress, mainOutlets, outletDirectionsUrl } from "@/data/outlets";
import { whatsappGreetingUrl } from "@/lib/whatsapp";
import { Container } from "@/components/ui/container";
import { socialIconMap, WhatsAppIcon } from "@/components/ui/social-icons";
import { Logo } from "./logo";

export function Footer() {
  const whatsapp = whatsappGreetingUrl();
  return (
    <footer className="relative overflow-hidden bg-cocoa-950 text-cream-200">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/60 to-transparent" />
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <div className="lg:col-span-4">
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream-200/70">
            Formed as a cloud kitchen in November 2022 and registered as {siteConfig.name} in March {siteConfig.established}.
            Cakes, mithai cakes, cookies and namkeens, made to make every moment sweeter.
          </p>
          {(socialLinks.length > 0 || isWhatsAppConfigured) && (
            <ul className="mt-6 flex flex-wrap items-center gap-2" aria-label="Social media">
              {whatsapp && (
                <li>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat on WhatsApp"
                    className="grid size-10 place-items-center rounded-full border border-gold-500/30 text-gold-300 transition hover:border-gold-400 hover:bg-gold-500/10"
                  >
                    <WhatsAppIcon className="size-[18px]" />
                  </a>
                </li>
              )}
              {socialLinks.map((link) => {
                const Icon = socialIconMap[link.id];
                return (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.label}
                      className="grid size-10 place-items-center rounded-full border border-gold-500/30 text-gold-300 transition hover:border-gold-400 hover:bg-gold-500/10"
                    >
                      <Icon className="size-[18px]" />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <nav aria-label="Footer" className="lg:col-span-2">
          <h2 className="font-sans text-xs font-bold tracking-[0.24em] text-gold-400 uppercase">Explore</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-cream-200/75 transition hover:text-gold-300">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/cart" className="text-cream-200/75 transition hover:text-gold-300">
                Your Cart
              </Link>
            </li>
            <li>
              <Link href="/account" className="text-cream-200/75 transition hover:text-gold-300">
                My Account & Orders
              </Link>
            </li>
          </ul>
        </nav>

        <div className="lg:col-span-2">
          <h2 className="font-sans text-xs font-bold tracking-[0.24em] text-gold-400 uppercase">Collections</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {collections.map((collection) => (
              <li key={collection.id}>
                <Link href={collection.href} className="text-cream-200/75 transition hover:text-gold-300">
                  {collection.id === "signature-cakes" ? "Signature Cakes" : collection.name}
                </Link>
              </li>
            ))}
          </ul>
          <h2 className="mt-8 font-sans text-xs font-bold tracking-[0.24em] text-gold-400 uppercase">Collaborations</h2>
          <ul className="mt-5 space-y-2 text-sm text-cream-200/75">
            {collaborationOutlets.map((outlet) => (
              <li key={outlet.name}>{outlet.name}</li>
            ))}
          </ul>
        </div>

        <div className="sm:col-span-2 lg:col-span-4">
          <h2 className="font-sans text-xs font-bold tracking-[0.24em] text-gold-400 uppercase">Visit Us</h2>
          <ul className="mt-5 space-y-5 text-sm">
            {mainOutlets.map((outlet) => (
              <li key={outlet.id} className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-cream-50">{outlet.label}</p>
                  <p className="mt-1 leading-relaxed text-cream-200/70">{formatOutletAddress(outlet)}</p>
                  <a
                    href={outletDirectionsUrl(outlet)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 hover:text-gold-200"
                  >
                    <Navigation className="size-3.5" aria-hidden="true" /> Get directions
                    <span className="sr-only"> to {outlet.label} (opens Google Maps)</span>
                  </a>
                </div>
              </li>
            ))}
            {phoneHref && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden="true" />
                <a href={phoneHref} className="text-cream-50 hover:text-gold-300">
                  {siteConfig.contact.phone}
                </a>
              </li>
            )}
            {siteConfig.contact.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden="true" />
                <a href={`mailto:${siteConfig.contact.email}`} className="text-cream-50 hover:text-gold-300">
                  {siteConfig.contact.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </Container>

      <div className="border-t border-gold-500/15">
        <Container className="flex flex-col items-center justify-between gap-3 py-6 text-center text-xs text-cream-200/55 sm:flex-row sm:text-left">
          <div>
            <p>
              © {siteConfig.name} · 100% Pure Veg · Estd. {siteConfig.established} · {siteConfig.city}, {siteConfig.region}
            </p>
            <p className="mt-1">
              Designed & developed by{" "}
              <a href="https://raheemkhan.com" target="_blank" rel="noopener" className="text-cream-200/75 transition hover:text-gold-300">
                Raheem Khan
              </a>
            </p>
          </div>
          <p>*{siteConfig.delivery.summary}. T&C apply.</p>
        </Container>
      </div>
    </footer>
  );
}
