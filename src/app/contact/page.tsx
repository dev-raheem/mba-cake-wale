import type { Metadata } from "next";
import { Mail, MapPin, Navigation, Phone } from "lucide-react";
import { isWhatsAppConfigured, phoneHref, siteConfig, socialLinks } from "@/config/site";
import { formatOutletAddress, mainOutlets, outletDirectionsUrl } from "@/data/outlets";
import { whatsappGreetingUrl } from "@/lib/whatsapp";
import { ExternalButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { socialIconMap, WhatsAppIcon } from "@/components/ui/social-icons";
import { EnquiryForm } from "@/components/contact/enquiry-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact MBA CAKE WALE, Jaunpur: WhatsApp ordering, outlet addresses, Google Maps directions and business enquiries for bulk, corporate and custom cake orders.",
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact" },
};

export default function ContactPage() {
  const whatsapp = whatsappGreetingUrl();
  return (
    <>
      <PageHeader
        eyebrow="Contact Us"
        crumbs={[{ label: "Contact" }]}
        title={
          <>
            We’d love to <span className="text-gold-600 italic">hear from you</span>
          </>
        }
        description="Order on WhatsApp, visit an outlet, or send a business enquiry for bulk, corporate or custom orders."
      />

      <section className="bg-cream-50 py-16 sm:py-20">
        <Container className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-10">
          <div className="space-y-6">
            <div className="rounded-[2rem] bg-cocoa-900 p-7 text-cream-100 sm:p-9">
              <h2 className="text-2xl font-medium text-cream-50">Order & enquiries</h2>
              <ul className="mt-6 space-y-4 text-sm">
                {phoneHref && (
                  <li className="flex items-center gap-3">
                    <Phone className="size-4 text-gold-300" aria-hidden="true" />
                    <a href={phoneHref} className="font-semibold hover:text-gold-300">
                      {siteConfig.contact.phone}
                    </a>
                  </li>
                )}
                {siteConfig.contact.email && (
                  <li className="flex items-center gap-3">
                    <Mail className="size-4 text-gold-300" aria-hidden="true" />
                    <a href={`mailto:${siteConfig.contact.email}`} className="font-semibold hover:text-gold-300">
                      {siteConfig.contact.email}
                    </a>
                  </li>
                )}
                {isWhatsAppConfigured && (
                  <li className="flex items-center gap-3">
                    <WhatsAppIcon className="size-4 text-gold-300" />
                    <span>WhatsApp ordering available</span>
                  </li>
                )}
                {!phoneHref && !siteConfig.contact.email && !isWhatsAppConfigured && (
                  <li className="text-cream-200/80">
                    Visit either of our outlets in Jaunpur, or send us an enquiry using the form.
                  </li>
                )}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                {whatsapp && (
                  <ExternalButton href={whatsapp} variant="whatsapp">
                    <WhatsAppIcon className="size-4" /> Chat on WhatsApp
                  </ExternalButton>
                )}
                {phoneHref && (
                  <ExternalButton href={phoneHref} variant="light">
                    <Phone className="size-4" aria-hidden="true" /> Call us
                  </ExternalButton>
                )}
              </div>
              {socialLinks.length > 0 && (
                <ul className="mt-7 flex flex-wrap gap-2 border-t border-gold-500/20 pt-6" aria-label="Social media">
                  {socialLinks.map((link) => {
                    const Icon = socialIconMap[link.id];
                    return (
                      <li key={link.id}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={link.label}
                          className="grid size-10 place-items-center rounded-full border border-gold-500/30 text-gold-300 hover:bg-gold-500/10"
                        >
                          <Icon className="size-[18px]" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {mainOutlets.map((outlet) => (
              <div key={outlet.id} className="rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-gold-200/60">
                <p className="text-xs font-bold tracking-[0.22em] text-gold-700 uppercase">{outlet.label}</p>
                <address className="mt-3 flex gap-2 text-sm leading-relaxed text-cocoa-700 not-italic">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
                  {formatOutletAddress(outlet)}
                </address>
                <ExternalButton href={outletDirectionsUrl(outlet)} variant="outline" size="sm" className="mt-4">
                  <Navigation className="size-3.5" aria-hidden="true" /> Get Directions
                  <span className="sr-only"> to {outlet.label} (opens Google Maps)</span>
                </ExternalButton>
              </div>
            ))}
          </div>

          <div className="rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-gold-200/60 sm:p-10">
            <p className="text-xs font-bold tracking-[0.24em] text-gold-700 uppercase">Business Enquiry</p>
            <h2 className="mt-3 text-3xl font-medium">Tell us what you need</h2>
            <p className="mt-2 text-sm text-cocoa-600">
              For bulk orders, corporate gifting, custom designer cakes or collaborations. Your enquiry goes straight to our team.
            </p>
            <div className="mt-8">
              <EnquiryForm />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
