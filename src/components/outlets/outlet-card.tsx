import { MapPin, Navigation, Phone, Store } from "lucide-react";
import { phoneHref } from "@/config/site";
import { formatOutletAddress, outletDirectionsUrl, type Outlet } from "@/data/outlets";
import { whatsappGreetingUrl } from "@/lib/whatsapp";
import { ExternalButton } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/social-icons";

export function OutletCard({ outlet, index }: { outlet: Outlet; index: number }) {
  const whatsapp = whatsappGreetingUrl(`an order from ${outlet.label} (${outlet.addressLines[0]})`);
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-white p-7 shadow-soft ring-1 ring-gold-200/60 sm:p-9">
      <span aria-hidden="true" className="absolute -top-4 -right-1 font-display text-[5.5rem] leading-none text-gold-100 sm:-top-6 sm:-right-2 sm:text-[8rem]">
        0{index + 1}
      </span>
      <div className="relative flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-cocoa-900 text-gold-300">
          <Store className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold tracking-[0.22em] text-gold-700 uppercase">{outlet.label}</p>
          <p className="text-sm text-cocoa-500">{outlet.since}</p>
        </div>
      </div>
      <h3 className="relative mt-6 text-2xl font-medium">{outlet.addressLines[0]}</h3>
      <address className="relative mt-3 flex gap-2 text-[0.95rem] leading-relaxed text-cocoa-600 not-italic">
        <MapPin className="mt-1 size-4 shrink-0 text-gold-600" aria-hidden="true" />
        {formatOutletAddress(outlet)}
      </address>
      <div className="relative mt-auto flex flex-wrap gap-3 pt-8">
        <ExternalButton href={outletDirectionsUrl(outlet)} variant="primary">
          <Navigation className="size-4" aria-hidden="true" /> Get Directions
          <span className="sr-only"> to {outlet.label} (opens Google Maps)</span>
        </ExternalButton>
        {whatsapp && (
          <ExternalButton href={whatsapp} variant="whatsapp">
            <WhatsAppIcon className="size-4" /> WhatsApp
          </ExternalButton>
        )}
        {phoneHref && (
          <ExternalButton href={phoneHref} variant="outline">
            <Phone className="size-4" aria-hidden="true" /> Call
          </ExternalButton>
        )}
      </div>
    </article>
  );
}
