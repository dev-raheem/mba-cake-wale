"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, ShoppingBag } from "lucide-react";
import { useCart, useHydrated } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { CartItems } from "./cart-items";
import { CheckoutForm } from "./checkout-form";

function CartSkeleton() {
  return (
    <div className="grid animate-pulse gap-8 lg:grid-cols-[1.25fr_1fr]" aria-hidden="true">
      <div className="h-80 rounded-[2rem] bg-white/70 ring-1 ring-gold-200/50" />
      <div className="h-[28rem] rounded-[2rem] bg-white/70 ring-1 ring-gold-200/50" />
    </div>
  );
}

export function CartView() {
  const hydrated = useHydrated();
  const { items, subtotal, count } = useCart();
  const [sentOrderNumber, setSentOrderNumber] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <>
        <p className="sr-only" role="status">
          Loading your cart…
        </p>
        <CartSkeleton />
      </>
    );
  }

  if (sentOrderNumber) {
    return (
      <div className="mx-auto max-w-lg rounded-[2rem] bg-white p-10 text-center shadow-soft ring-1 ring-gold-200/60" role="status">
        <CheckCircle2 className="mx-auto size-14 text-[#1f8f4e]" aria-hidden="true" />
        <h2 className="mt-5 text-3xl font-medium">Thank you!</h2>
        <p className="mt-4 inline-flex flex-col items-center rounded-2xl bg-cream-100 px-5 py-2.5 ring-1 ring-gold-200">
          <span className="text-[11px] font-bold tracking-[0.2em] text-gold-700 uppercase">Order number</span>
          <span className="mt-0.5 font-mono text-lg font-bold tracking-wide whitespace-nowrap text-cocoa-950">{sentOrderNumber}</span>
        </p>
        <p className="mt-4 leading-relaxed text-cocoa-600">
          Your order message has been sent from your WhatsApp. It is confirmed once our team replies with the final amount and
          timing.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/account">View my orders</ButtonLink>
          <ButtonLink href="/cakes" variant="outline">
            Continue browsing
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-[2rem] bg-white p-10 text-center shadow-soft ring-1 ring-gold-200/60">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-cream-100 text-gold-600">
          <ShoppingBag className="size-9" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <h2 className="mt-6 text-3xl font-medium">Your cart is empty</h2>
        <p className="mt-3 text-cocoa-600">Choose a cake or treat you love and it will appear here.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/cakes">Browse cakes</ButtonLink>
          <ButtonLink href="/products" variant="outline">
            Cookies & namkeens
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
      <section aria-labelledby="cart-items-heading" className="rounded-[2rem] bg-white p-6 shadow-soft ring-1 ring-gold-200/60 sm:p-8">
        <div className="flex items-baseline justify-between border-b border-gold-200/70 pb-4">
          <h2 id="cart-items-heading" className="text-2xl font-medium">
            Your items <span className="text-base text-cocoa-500">({count})</span>
          </h2>
          <p className="font-bold">{formatPrice(subtotal)}</p>
        </div>
        <div className="pt-5">
          <CartItems items={items} />
        </div>
        <ButtonLink href="/cakes" variant="ghost" size="sm" className="mt-6">
          <ArrowLeft className="size-4" aria-hidden="true" /> Add more treats
        </ButtonLink>
      </section>

      <section
        aria-labelledby="checkout-heading"
        className="rounded-[2rem] bg-white p-6 shadow-soft ring-1 ring-gold-200/60 sm:p-8 lg:sticky lg:top-28"
      >
        <h2 id="checkout-heading" className="text-2xl font-medium">
          Delivery & details
        </h2>
        <p className="mt-1 mb-6 text-sm text-cocoa-600">We’ll prepare a WhatsApp message with your complete order.</p>
        <CheckoutForm items={items} subtotal={subtotal} onOrderSent={setSentOrderNumber} />
      </section>
    </div>
  );
}
