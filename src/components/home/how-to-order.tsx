import { CakeSlice, ClipboardList, Info } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppIcon } from "@/components/ui/social-icons";

const steps = [
  {
    icon: CakeSlice,
    title: "Choose your treats",
    text: "Pick a cake, select the weight and quantity, and add a message for the cake.",
  },
  {
    icon: ClipboardList,
    title: "Add your details",
    text: "Choose home delivery or outlet pickup, with your preferred date and time.",
  },
  {
    icon: WhatsAppIcon,
    title: "Send on WhatsApp",
    text: "Your order is sent to our team on WhatsApp. We confirm the order and final amount.",
  },
];

export function HowToOrder() {
  return (
    <section className="bg-cream-50 py-20 sm:py-24" aria-labelledby="how-heading">
      <Container>
        <SectionHeading
          eyebrow="Simple Ordering"
          title={<span id="how-heading">Order in three easy steps</span>}
        />
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="relative rounded-3xl bg-white p-8 shadow-soft ring-1 ring-cocoa-900/5">
              <span className="absolute top-6 right-7 font-display text-5xl text-gold-200" aria-hidden="true">
                0{index + 1}
              </span>
              <span className="grid size-14 place-items-center rounded-2xl bg-cocoa-900 text-gold-300">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-xl font-medium">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cocoa-600">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mx-auto mt-8 flex max-w-3xl items-start justify-center gap-2 text-center text-sm text-cocoa-600">
          <Info className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
          {siteConfig.delivery.terms}
        </p>
      </Container>
    </section>
  );
}
