import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { AccountView } from "@/components/account/account-view";

export const metadata: Metadata = {
  title: "My Account & Orders",
  description: "Log in with your mobile number to see your MBA CAKE WALE orders and order again.",
  alternates: { canonical: "/account" },
  robots: { index: false, follow: true },
};

export default function AccountPage() {
  return (
    <>
      <PageHeader
        eyebrow="My Account"
        crumbs={[{ label: "My Account" }]}
        title={
          <>
            Your orders, <span className="text-gold-600 italic">all in one place</span>
          </>
        }
        description="Log in with your mobile number to see every order you have sent us, with its order number."
      />
      <div className="bg-cream-50 py-12 sm:py-16">
        <Container>
          <AccountView />
        </Container>
      </div>
    </>
  );
}
