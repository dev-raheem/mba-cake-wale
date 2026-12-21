"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LogOut, PackageOpen, RotateCcw, ShieldCheck, Smartphone, Store, Truck } from "lucide-react";
import { findLiveProduct } from "@/lib/catalog";
import { useCatalogChanges } from "@/lib/live-config";
import {
  firstName,
  formatMobile,
  login,
  logout,
  useAllOrders,
  useCustomer,
  type Customer,
  type SavedOrder,
} from "@/lib/account-store";
import { addToCart, useHydrated } from "@/lib/cart-store";
import { formatDisplayDate, formatDisplayTime, formatPrice } from "@/lib/format";
import { normaliseIndianMobile, validateMobile, validateName } from "@/lib/validation";
import { orderEnquiryUrl } from "@/lib/whatsapp";
import { Button, ButtonLink, ExternalButton } from "@/components/ui/button";
import { Field, fieldAria, inputClasses, Notice } from "@/components/ui/field";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { ShareAppButton } from "@/components/layout/share-button";

const card = "rounded-[2rem] bg-white p-6 shadow-soft ring-1 ring-gold-200/60 sm:p-8";

/* ── Login ──────────────────────────────────────────────────────────────── */

function LoginCard() {
  const id = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = { name: validateName(name), phone: validateMobile(phone) };
    setErrors(next);
    if (next.name) return document.getElementById(`${id}-name`)?.focus();
    if (next.phone) return document.getElementById(`${id}-phone`)?.focus();
    login({ name, phone: normaliseIndianMobile(phone) as string });
  }

  return (
    <div className={`${card} mx-auto max-w-md`}>
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-cocoa-900 text-gold-300">
        <Smartphone className="size-7" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-center text-3xl font-medium">Login</h2>
      <p className="mt-2 text-center text-sm leading-relaxed text-cocoa-600">
        Enter your name and mobile number to see your orders and order faster.
      </p>
      <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
        <Field id={`${id}-name`} label="Your name" error={errors.name}>
          <input
            {...fieldAria(`${id}-name`, errors.name)}
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
            }}
            className={`${inputClasses} h-12`}
          />
        </Field>
        <Field id={`${id}-phone`} label="Mobile number" error={errors.phone}>
          <input
            {...fieldAria(`${id}-phone`, errors.phone)}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="10-digit mobile"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (errors.phone) setErrors((current) => ({ ...current, phone: undefined }));
            }}
            className={`${inputClasses} h-12`}
          />
        </Field>
        <Button type="submit" size="lg" className="w-full">
          Login
        </Button>
      </form>
      <p className="mt-5 flex gap-2 text-xs leading-relaxed text-cocoa-500">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#1f8f4e]" aria-hidden="true" />
        No OTP needed. Your name, number and orders are saved only on this phone.
      </p>
    </div>
  );
}

/* ── Orders ─────────────────────────────────────────────────────────────── */

function placedOn(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return `${formatDisplayDate(day)}, ${formatDisplayTime(`${pad(date.getHours())}:${pad(date.getMinutes())}`)}`;
}

function OrderCard({ order }: { order: SavedOrder }) {
  const router = useRouter();
  const [unavailable, setUnavailable] = useState(false);
  const catalog = useCatalogChanges();
  const enquiry = orderEnquiryUrl(order.orderNo);
  const delivery = order.method === "delivery";

  function orderAgain() {
    let added = 0;
    for (const item of order.items) {
      const product = findLiveProduct(catalog, item.slug);
      if (!product || product.hidden || !product.variants.some((variant) => variant.id === item.variantId)) continue;
      addToCart({ slug: item.slug, variantId: item.variantId, quantity: item.quantity, message: item.message });
      added += 1;
    }
    if (added === 0) setUnavailable(true);
    else router.push("/cart");
  }

  return (
    <li className={card}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-dashed border-gold-300/70 pb-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold-700 uppercase">Order number</p>
          <p className="mt-1 font-mono text-lg font-bold tracking-wide text-cocoa-950">{order.orderNo}</p>
          <p className="mt-1 text-xs text-cocoa-500">Placed {placedOn(order.placedAt)}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef8f1] px-3 py-1.5 text-xs font-semibold text-[#1a5c34] ring-1 ring-[#bfe3cb]">
          <WhatsAppIcon className="size-3.5" /> Sent on WhatsApp
        </span>
      </div>

      <ul className="divide-y divide-gold-200/60">
        {order.items.map((item, index) => (
          <li key={`${item.slug}-${item.variantId}-${index}`} className="flex justify-between gap-4 py-3 text-sm">
            <span className="text-cocoa-800">
              <span className="font-semibold">{item.quantity} ×</span> {item.name}{" "}
              <span className="text-cocoa-500">({item.variant})</span>
              {item.message && <span className="block text-xs text-cocoa-500">Message on cake: “{item.message}”</span>}
            </span>
            <span className="shrink-0 font-semibold text-cocoa-900">{formatPrice(item.lineTotal)}</span>
          </li>
        ))}
      </ul>

      {order.coupon && order.discount ? (
        <div className="flex justify-between gap-4 border-t border-gold-200 pt-3 pb-1 text-sm text-[#1a7a43]">
          <span>
            Promo <span className="font-mono font-bold">{order.coupon.code}</span> ({order.coupon.percent}% off)
          </span>
          <span className="font-semibold whitespace-nowrap">−{formatPrice(order.discount)}</span>
        </div>
      ) : null}
      {delivery && order.deliveryCharged ? (
        <div className="flex justify-between gap-4 border-t border-gold-200 pt-3 pb-1 text-sm text-cocoa-700">
          <span>Delivery charge (Mini & Nano Cakes)</span>
          <span className="font-semibold whitespace-nowrap">
            {order.deliveryCharge ? formatPrice(order.deliveryCharge) : "Told on WhatsApp"}
          </span>
        </div>
      ) : null}
      <div className="mt-1 flex items-baseline justify-between border-t border-gold-200 pt-3">
        <span className="text-sm font-bold text-cocoa-900">Estimated total</span>
        <span className="font-display text-2xl text-cocoa-950">{formatPrice(order.total)}</span>
      </div>

      <p className="mt-4 flex gap-2.5 rounded-2xl bg-cream-100 p-4 text-sm leading-relaxed text-cocoa-700">
        {delivery ? (
          <Truck className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
        ) : (
          <Store className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
        )}
        <span>
          <span className="font-semibold text-cocoa-900">
            {delivery ? "Home delivery" : "Pickup"} · {formatDisplayDate(order.date)}, {formatDisplayTime(order.time)}
          </span>
          <span className="block text-cocoa-600">
            {delivery ? [order.address, order.landmark].filter(Boolean).join(", ") : order.pickupOutlet}
          </span>
        </span>
      </p>

      {unavailable && (
        <Notice tone="warning" className="mt-4">
          These items are no longer on our menu. Please choose from our latest cakes.
        </Notice>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="primary" size="md" onClick={orderAgain} className="max-sm:flex-1">
          <RotateCcw className="size-4" aria-hidden="true" /> Order again
        </Button>
        {enquiry && (
          <ExternalButton href={enquiry} variant="outline" size="md" className="max-sm:flex-1">
            <WhatsAppIcon className="size-4" /> Ask about it
          </ExternalButton>
        )}
      </div>
    </li>
  );
}

/* ── Page ───────────────────────────────────────────────────────────────── */

function Profile({ customer, orderCount }: { customer: Customer; orderCount: number }) {
  return (
    <aside className={`${card} lg:sticky lg:top-28`}>
      <p className="text-xs font-bold tracking-[0.24em] text-gold-700 uppercase">My Account</p>
      <h2 className="mt-2 text-[1.75rem] leading-tight font-medium sm:text-3xl">Namaste, {firstName(customer.name)}!</h2>
      <p className="mt-3 font-semibold text-cocoa-900">{customer.name}</p>
      <p className="text-sm text-cocoa-600">
        {formatMobile(customer.phone)} · {orderCount} {orderCount === 1 ? "order" : "orders"}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-1">
        <ButtonLink href="/cakes" size="md">
          Order a cake
        </ButtonLink>
        <Button variant="outline" size="md" onClick={logout}>
          <LogOut className="size-4" aria-hidden="true" /> Logout
        </Button>
      </div>
      <ShareAppButton label="Share with friends" className="mt-3 h-11" />
    </aside>
  );
}

export function AccountView() {
  const hydrated = useHydrated();
  const customer = useCustomer();
  const allOrders = useAllOrders();
  const orders = useMemo(
    () => (customer ? allOrders.filter((order) => order.phone === customer.phone) : []),
    [allOrders, customer],
  );

  if (!hydrated) {
    return (
      <div className="mx-auto h-[28rem] max-w-md animate-pulse rounded-[2rem] bg-white/70 ring-1 ring-gold-200/50" aria-hidden="true" />
    );
  }

  if (!customer) return <LoginCard />;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <Profile customer={customer} orderCount={orders.length} />
      <section aria-labelledby="orders-heading">
        <h2 id="orders-heading" className="text-3xl font-medium">
          My Orders
        </h2>
        {orders.length === 0 ? (
          <div className={`${card} mt-5 text-center`}>
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-cream-100 text-gold-600">
              <PackageOpen className="size-8" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <p className="mt-4 text-xl font-medium text-cocoa-900">No orders yet</p>
            <p className="mt-2 text-sm text-cocoa-600">
              When you send an order from your cart, it appears here with its order number.
            </p>
            <ButtonLink href="/cakes" className="mt-6">
              Browse cakes
            </ButtonLink>
          </div>
        ) : (
          <ul className="mt-5 space-y-5">
            {orders.map((order) => (
              <OrderCard key={order.orderNo} order={order} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
