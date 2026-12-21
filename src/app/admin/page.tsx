import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { AdminApp } from "@/components/admin/admin-app";

export const metadata: Metadata = {
  title: "Admin",
  description: "MBA CAKE WALE admin: orders, customers, prices and offers.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="bg-cream-50 py-10 sm:py-14">
      <Container>
        <p className="text-xs font-bold tracking-[0.26em] text-gold-700 uppercase">MBA CAKE WALE</p>
        <h1 className="mt-2 mb-8 text-4xl font-medium sm:text-5xl">Admin</h1>
        <AdminApp />
      </Container>
    </div>
  );
}
