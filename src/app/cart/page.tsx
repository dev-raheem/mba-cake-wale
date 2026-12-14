import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Your Cart",
  description: "Review your MBA CAKE WALE order and send it on WhatsApp.",
  alternates: { canonical: "/cart" },
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your Cart"
        crumbs={[{ label: "Cart" }]}
        title={
          <>
            Almost ready to <span className="text-gold-600 italic">celebrate</span>
          </>
        }
        description="Review your items, add delivery or pickup details, and send your order to us on WhatsApp."
      />
      <div className="bg-cream-50 py-12 sm:py-16">
        <Container>
          <CartView />
        </Container>
      </div>
    </>
  );
}
