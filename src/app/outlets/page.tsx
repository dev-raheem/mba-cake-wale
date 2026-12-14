import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { OutletsSection } from "@/components/outlets/outlets-section";
import { CtaBand } from "@/components/home/cta-band";

export const metadata: Metadata = {
  title: "Our Outlets in Jaunpur",
  description:
    "Visit MBA CAKE WALE at Jesis Chauraha Road (beside Maharaja Titan Showroom) and Sutahatti Chauraha, Jaunpur Junction Road (beside HDFC Bank), Jaunpur – 222001.",
  alternates: { canonical: "/outlets" },
  openGraph: { url: "/outlets" },
};

export default function OutletsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our Outlets"
        crumbs={[{ label: "Our Outlets" }]}
        title={
          <>
            Come say hello in <span className="text-gold-600 italic">Jaunpur</span>
          </>
        }
        description="Pick up your order, choose a cake in person, or get directions to our nearest outlet."
      />
      <OutletsSection showLink={false} />
      <div className="bg-cream-50 pt-20 sm:pt-24">
        <CtaBand />
      </div>
    </>
  );
}
