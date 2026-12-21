"use client";

import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import { Copy, Info, Loader2, MapPin, Store, Truck, UserRound } from "lucide-react";
import { isWhatsAppConfigured, siteConfig } from "@/config/site";
import { formatOutletAddress, outletDirectionsUrl, pickupOutlet, pickupOutletShortName, pickupOutletText } from "@/data/outlets";
import { formatMobile, login, saveOrder, useCustomer } from "@/lib/account-store";
import { findLiveProduct } from "@/lib/catalog";
import { clearCart, type ResolvedCartLine } from "@/lib/cart-store";
import { formatPrice, todayIsoDate } from "@/lib/format";
import { useCatalogChanges, useSmallCakeDelivery } from "@/lib/live-config";
import { placeOrder } from "@/lib/order-client";
import {
  ORDER_PREFIX,
  SMALL_CAKES_LABEL,
  couponProblem,
  fallbackOrderNumber,
  orderTotals,
  type OrderRequest,
  type OrderResponse,
  type PricedItem,
  type PublicCoupon,
} from "@/lib/pricing";
import { normaliseIndianMobile, validateMobile, validateName, validateRequiredText } from "@/lib/validation";
import { buildOrderMessage, whatsappUrl, type FulfilmentMethod, type MessageItem } from "@/lib/whatsapp";
import { Button, ExternalButton } from "@/components/ui/button";
import { Field, fieldAria, inputClasses, Notice } from "@/components/ui/field";
import { cn } from "@/components/ui/cn";
import { WhatsAppIcon } from "@/components/ui/social-icons";
import { PromoCode } from "./promo-code";

type Values = {
  name: string;
  phone: string;
  method: FulfilmentMethod;
  address: string;
  landmark: string;
  date: string;
  time: string;
  notes: string;
};
type Errors = Partial<Record<keyof Values, string>>;

const MAX_DAYS_AHEAD = 60;

function addDays(isoDate: string, days: number) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function validate(values: Values, today: string): Errors {
  const errors: Errors = {
    name: validateName(values.name),
    phone: validateMobile(values.phone),
  };
  if (values.method === "delivery") {
    errors.address = validateRequiredText(values.address, "your delivery address", { min: 10, max: 300 });
  }
  if (!values.date) errors.date = "Please choose a date.";
  else if (values.date < today) errors.date = "Please choose today or a later date.";
  else if (values.date > addDays(today, MAX_DAYS_AHEAD)) errors.date = `Please choose a date within ${MAX_DAYS_AHEAD} days.`;
  if (!values.time) {
    errors.time = "Please choose a time.";
  } else if (values.date === today) {
    const now = new Date();
    const [h, m] = values.time.split(":").map(Number);
    if (h * 60 + m <= now.getHours() * 60 + now.getMinutes()) errors.time = "That time has passed. Please choose a later time.";
  }
  if (values.notes.length > 300) errors.notes = "Please keep notes under 300 characters.";
  return Object.fromEntries(Object.entries(errors).filter(([, value]) => value)) as Errors;
}

type Stage =
  | { kind: "form" }
  | { kind: "sending" }
  | { kind: "sent"; url: string; orderNumber: string; opened: boolean; notice?: string }
  | { kind: "unavailable"; text: string };

/** A random id for this checkout. Works on plain-http test addresses too, unlike crypto.randomUUID. */
function newClientRef(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Opens a tab while the customer's tap still counts (browsers block tabs opened
 * later), showing "Opening WhatsApp…" until the order number arrives.
 */
function openWhatsAppTab(): Window | null {
  try {
    const tab = window.open("", "_blank");
    if (!tab) return null;
    tab.opener = null;
    tab.document.title = "Opening WhatsApp…";
    tab.document.body.style.cssText =
      "margin:0;height:100vh;display:grid;place-items:center;font:600 16px system-ui,sans-serif;color:#2a190f;background:#fcf7ee";
    tab.document.body.textContent = "Opening WhatsApp…";
    return tab;
  } catch {
    return null;
  }
}

/** Cart lines in the shape the order server prices them. */
const toPricedItems = (items: ResolvedCartLine[]): PricedItem[] =>
  items.map((item) => ({
    slug: item.slug,
    variantId: item.variantId,
    name: item.product.name,
    variant: item.variant.label,
    quantity: item.quantity,
    price: item.unitPrice,
    lineTotal: item.lineTotal,
    ...(item.message ? { message: item.message } : {}),
    ...(item.noOffers ? { noOffers: true } : {}),
  }));

export function CheckoutForm({
  items,
  subtotal,
  onOrderSent,
}: {
  items: ResolvedCartLine[];
  subtotal: number;
  /** Called when the customer confirms they sent the WhatsApp message. */
  onOrderSent: (orderNumber: string) => void;
}) {
  const customer = useCustomer();
  const catalog = useCatalogChanges();
  const smallCakeDelivery = useSmallCakeDelivery();
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  // Rendered only in the browser (see CartView), so reading the clock here is safe.
  const today = useMemo(() => todayIsoDate(), []);
  // One order per checkout: sending again after an edit updates the same order and keeps its number.
  const [clientRef] = useState(newClientRef);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [coupon, setCoupon] = useState<PublicCoupon | null>(null);
  // A logged-in customer's name and number are filled in; "Change" shows the fields again.
  const [editingContact, setEditingContact] = useState(!customer);
  const [values, setValues] = useState<Values>({
    name: customer?.name ?? "",
    phone: customer?.phone ?? "",
    method: "delivery",
    address: "",
    landmark: "",
    date: "",
    time: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [stage, setStage] = useState<Stage>({ kind: "form" });
  const [copied, setCopied] = useState(false);

  const f = (name: keyof Values) => `${id}-${name}`;
  const set = <K extends keyof Values>(name: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const pricedItems = toPricedItems(items);
  const totals = orderTotals(pricedItems, coupon, values.method, smallCakeDelivery);
  const { discount, total } = totals;
  const smallCakes = items.some((item) => item.noOffers);
  const onlySmallCakes = items.length > 0 && items.every((item) => item.noOffers);
  const toMessageItems = (list: PricedItem[]): MessageItem[] =>
    list.map((item) => ({ ...item, needsPhoto: findLiveProduct(catalog, item.slug)?.needsPhoto }));

  const details = {
    name: values.name || "—",
    phone: normaliseIndianMobile(values.phone) ?? values.phone,
    method: values.method,
    address: values.address,
    landmark: values.landmark,
    pickupOutlet: pickupOutletText(),
    date: values.date || "—",
    time: values.time || "—",
    notes: values.notes,
  };
  const preview = buildOrderMessage(
    { ...details, orderNumber: orderNumber ?? `${ORDER_PREFIX}… (given when you send)` },
    toMessageItems(pricedItems),
    { ...totals, coupon },
  );

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (stage.kind === "sending") return;
    const nextErrors = validate(values, todayIsoDate());
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0] as keyof Values | undefined;
    if (firstInvalid) {
      const target = formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(f(firstInvalid))}`);
      if (firstInvalid === "name" || firstInvalid === "phone") {
        // The fields are hidden while "Ordering as" shows: reveal them, then focus.
        setEditingContact(true);
        requestAnimationFrame(() => target?.focus());
      } else {
        target?.focus();
      }
      return;
    }
    // Log the customer in with these details.
    const phone = normaliseIndianMobile(values.phone) ?? values.phone;
    login({ name: values.name, phone });

    const usableCoupon = coupon && !couponProblem(coupon, values.method) ? coupon : null;
    const request: OrderRequest = {
      clientRef,
      name: values.name.trim(),
      phone,
      method: values.method,
      ...(values.method === "delivery"
        ? { address: values.address.trim(), landmark: values.landmark.trim() || undefined }
        : { pickupOutlet: pickupOutletText() }),
      date: values.date,
      time: values.time,
      notes: values.notes.trim() || undefined,
      items: items.map((item) => ({ slug: item.slug, variantId: item.variantId, quantity: item.quantity, message: item.message })),
      ...(usableCoupon ? { coupon: usableCoupon.code } : {}),
    };

    const tab = isWhatsAppConfigured ? openWhatsAppTab() : null;
    setStage({ kind: "sending" });
    const result = await placeOrder(request);

    // The server's number and prices win. If it can't be reached, the order
    // still goes out on WhatsApp with a stand-in number and syncs later.
    let order: OrderResponse;
    let pending: OrderRequest | undefined;
    if (result.kind === "placed") {
      order = result.order;
    } else {
      const number = orderNumber ?? fallbackOrderNumber();
      const fallback = orderTotals(pricedItems, usableCoupon, values.method, smallCakeDelivery);
      order = {
        orderNo: number,
        items: pricedItems,
        subtotal: fallback.subtotal,
        discount: fallback.discount,
        deliveryCharged: fallback.deliveryCharged,
        deliveryCharge: fallback.deliveryCharge,
        total: fallback.total,
        coupon: usableCoupon,
      };
      if (result.kind === "unreachable") {
        pending = { ...request, placedAt: new Date().toISOString(), ...(number.startsWith(`${ORDER_PREFIX}W`) ? { fallbackNo: number } : {}) };
      }
    }
    setOrderNumber(order.orderNo);
    if (order.couponError) setCoupon(null);

    saveOrder({
      orderNo: order.orderNo,
      phone,
      name: values.name.trim(),
      placedAt: new Date().toISOString(),
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      ...(order.coupon && order.discount > 0 ? { coupon: { code: order.coupon.code, percent: order.coupon.percent } } : {}),
      ...(order.deliveryCharged ? { deliveryCharged: true, deliveryCharge: order.deliveryCharge } : {}),
      total: order.total,
      method: values.method,
      ...(values.method === "delivery"
        ? { address: values.address.trim(), landmark: values.landmark.trim() || undefined }
        : { pickupOutlet: pickupOutletText() }),
      date: values.date,
      time: values.time,
      notes: values.notes.trim() || undefined,
      pending,
    });

    const message = buildOrderMessage({ ...details, orderNumber: order.orderNo }, toMessageItems(order.items), order);
    const url = whatsappUrl(message);
    if (url) {
      if (tab && !tab.closed) tab.location.replace(url);
      setStage({ kind: "sent", url, orderNumber: order.orderNo, opened: !!tab && !tab.closed, notice: order.couponError });
    } else {
      tab?.close();
      setStage({ kind: "unavailable", text: message });
    }
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (stage.kind === "sent") {
    return (
      <div role="status" className="space-y-4">
        <Notice tone="success">
          <p className="text-base font-bold">
            {stage.opened ? "Almost done: please tap “Send” in WhatsApp." : "Almost done: open WhatsApp and tap “Send”."}
          </p>
          <p className="mt-1 font-semibold">
            Your order number: <span className="font-mono tracking-wide whitespace-nowrap">{stage.orderNumber}</span>
          </p>
          <p className="mt-2">
            {stage.opened ? "WhatsApp has opened with your order details." : "Your order details are ready in WhatsApp."} Your order
            reaches us only after you send that message, and it is confirmed when our team replies.
          </p>
        </Notice>
        {stage.notice && <Notice tone="warning">{stage.notice}</Notice>}
        <ExternalButton href={stage.url} variant="whatsapp" size="lg" className="w-full">
          <WhatsAppIcon className="size-5" /> {stage.opened ? "Open WhatsApp again" : "Open WhatsApp"}
        </ExternalButton>
        <Button
          size="lg"
          variant="outline"
          className="w-full"
          onClick={() => {
            clearCart();
            onOrderSent(stage.orderNumber);
          }}
        >
          I’ve sent it, clear my cart
        </Button>
        <button
          type="button"
          onClick={() => setStage({ kind: "form" })}
          className="w-full text-center text-sm font-semibold text-cocoa-600 underline decoration-gold-400 underline-offset-4 hover:text-cocoa-900"
        >
          Edit order details
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5">
      {!editingContact && (
        <div className="flex items-center gap-3 rounded-2xl bg-cream-100 p-4 ring-1 ring-gold-200/70">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cocoa-900 text-gold-300">
            <UserRound className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-cocoa-500">Ordering as</p>
            <p className="truncate font-bold text-cocoa-900">{values.name}</p>
            <p className="text-sm text-cocoa-600">{formatMobile(normaliseIndianMobile(values.phone) ?? values.phone)}</p>
          </div>
          <button
            type="button"
            onClick={() => setEditingContact(true)}
            className="shrink-0 rounded-full px-3 py-2 text-sm font-semibold text-gold-700 underline decoration-gold-400 underline-offset-4 hover:text-cocoa-900"
          >
            Change
          </button>
        </div>
      )}
      <div className={cn("grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2", !editingContact && "hidden")}>
        <Field id={f("name")} label="Full name" error={errors.name}>
          <input
            {...fieldAria(f("name"), errors.name)}
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            className={`${inputClasses} h-12`}
          />
        </Field>
        <Field id={f("phone")} label="Mobile number" error={errors.phone}>
          <input
            {...fieldAria(f("phone"), errors.phone)}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="10-digit mobile"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            className={`${inputClasses} h-12`}
          />
        </Field>
      </div>

      <fieldset>
        <legend className="text-sm font-bold text-cocoa-900">How would you like to receive it?</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {(
            [
              { value: "delivery", label: "Home Delivery", icon: Truck },
              { value: "pickup", label: "Pickup", icon: Store },
            ] as const
          ).map(({ value, label, icon: Icon }) => {
            const selected = values.method === value;
            return (
              <label
                key={value}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3.5 ring-1 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-600",
                  selected ? "bg-cocoa-900 text-cream-50 ring-cocoa-900" : "bg-white text-cocoa-800 ring-gold-200 hover:ring-gold-400",
                )}
              >
                <input
                  type="radio"
                  name={f("method")}
                  value={value}
                  checked={selected}
                  onChange={() => set("method", value)}
                  className="sr-only"
                />
                <Icon className={cn("size-5", selected ? "text-gold-300" : "text-gold-600")} aria-hidden="true" />
                <span className="text-sm font-bold">{label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {values.method === "delivery" ? (
        <>
          <Field
            id={f("address")}
            label="Delivery address"
            error={errors.address}
            hint="House / flat, street, area. Delivery to your address is confirmed by our team."
          >
            <textarea
              {...fieldAria(f("address"), errors.address, true)}
              rows={3}
              autoComplete="street-address"
              value={values.address}
              onChange={(e) => set("address", e.target.value)}
              className={`${inputClasses} py-3`}
            />
          </Field>
          <Field id={f("landmark")} label="Landmark" optional>
            <input
              id={f("landmark")}
              type="text"
              value={values.landmark}
              onChange={(e) => set("landmark", e.target.value)}
              className={`${inputClasses} h-12`}
            />
          </Field>
        </>
      ) : (
        <div className="rounded-2xl bg-cream-100 p-4 ring-1 ring-gold-200/70">
          <p className="text-sm font-bold text-cocoa-900">Pickup from our {pickupOutletShortName} outlet</p>
          <p className="mt-1 flex gap-2 text-xs leading-relaxed text-cocoa-600">
            <Store className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
            <span>
              {pickupOutlet.label}: {formatOutletAddress(pickupOutlet)}
            </span>
          </p>
          <a
            href={outletDirectionsUrl(pickupOutlet)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-700 underline decoration-gold-400 underline-offset-4 hover:text-cocoa-900"
          >
            <MapPin className="size-3.5" aria-hidden="true" /> Get directions
          </a>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Field id={f("date")} label={values.method === "delivery" ? "Delivery date" : "Pickup date"} error={errors.date}>
          <input
            {...fieldAria(f("date"), errors.date)}
            type="date"
            min={today}
            max={addDays(today, MAX_DAYS_AHEAD)}
            value={values.date}
            onChange={(e) => set("date", e.target.value)}
            className={`${inputClasses} h-12`}
          />
        </Field>
        <Field id={f("time")} label="Preferred time" error={errors.time}>
          <input
            {...fieldAria(f("time"), errors.time)}
            type="time"
            value={values.time}
            onChange={(e) => set("time", e.target.value)}
            className={`${inputClasses} h-12`}
          />
        </Field>
      </div>

      <Field id={f("notes")} label="Notes for our team" optional error={errors.notes}>
        <textarea
          {...fieldAria(f("notes"), errors.notes)}
          rows={2}
          maxLength={300}
          placeholder="Flavour preference, candles, special instructions…"
          value={values.notes}
          onChange={(e) => set("notes", e.target.value)}
          className={`${inputClasses} py-3`}
        />
      </Field>

      <PromoCode
        method={values.method}
        coupon={coupon}
        onChange={setCoupon}
        onSwitchToPickup={() => set("method", "pickup")}
        smallCakes={onlySmallCakes ? "only" : smallCakes ? "some" : "none"}
      />

      <dl className="space-y-2 rounded-2xl bg-cream-100 p-5 text-sm ring-1 ring-gold-200/60">
        <div className="flex justify-between">
          <dt className="text-cocoa-600">Items subtotal</dt>
          <dd className="font-semibold text-cocoa-900">{formatPrice(subtotal)}</dd>
        </div>
        {discount > 0 && coupon && (
          <div className="flex justify-between gap-4 text-[#1a7a43]">
            <dt>
              Promo <span className="font-mono font-bold">{coupon.code}</span> ({coupon.percent}% off)
              {smallCakes && <span className="block text-xs opacity-80">Not on {SMALL_CAKES_LABEL}</span>}
            </dt>
            <dd className="font-semibold whitespace-nowrap">−{formatPrice(discount)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-cocoa-600">
            {values.method === "delivery" ? (totals.deliveryCharged ? `Delivery charge (${SMALL_CAKES_LABEL})` : "Delivery") : "Pickup"}
          </dt>
          <dd className="text-right font-semibold text-cocoa-900">
            {values.method === "pickup"
              ? "Free"
              : totals.deliveryCharged
                ? totals.deliveryCharge > 0
                  ? formatPrice(totals.deliveryCharge)
                  : "Told on WhatsApp"
                : "Free in Jaunpur city*"}
          </dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-gold-200 pt-3">
          <dt className="font-bold text-cocoa-900">Estimated total</dt>
          <dd className="text-right font-display text-2xl text-cocoa-950">
            {formatPrice(total)}
            {totals.deliveryCharged && totals.deliveryCharge === 0 && (
              <span className="block font-sans text-xs font-semibold text-cocoa-500">+ delivery charge</span>
            )}
          </dd>
        </div>
        <p className="flex gap-2 pt-1 text-xs leading-relaxed text-cocoa-500">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {values.method === "pickup"
            ? `Collect your order from our ${pickupOutletShortName} outlet. Our team will confirm when it is ready.`
            : totals.deliveryCharged
              ? `${SMALL_CAKES_LABEL} have no free home delivery: a delivery charge applies${
                  onlySmallCakes ? ", or pick them up free from our outlet" : ""
                }. Every delivery slot is confirmed by our team on WhatsApp.`
              : siteConfig.delivery.terms}
        </p>
      </dl>

      <details className="group rounded-2xl ring-1 ring-gold-200/70">
        <summary className="cursor-pointer list-none px-5 py-3.5 text-sm font-semibold text-cocoa-700 marker:hidden">
          <span className="group-open:hidden">Preview WhatsApp message</span>
          <span className="hidden group-open:inline">Hide preview</span>
        </summary>
        <pre className="max-h-72 overflow-auto border-t border-gold-200/70 px-5 py-4 font-sans text-xs leading-relaxed whitespace-pre-wrap text-cocoa-700">
          {preview}
        </pre>
      </details>

      {isWhatsAppConfigured ? (
        <Button type="submit" variant="whatsapp" size="lg" className="w-full" disabled={stage.kind === "sending"}>
          {stage.kind === "sending" ? (
            <>
              <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Getting your order number…
            </>
          ) : (
            <>
              <WhatsAppIcon className="size-5" /> Send Order on WhatsApp
            </>
          )}
        </Button>
      ) : (
        <Button type="submit" size="lg" className="w-full">
          Review order
        </Button>
      )}
      <p className="text-center text-xs text-cocoa-500">
        Your order is confirmed only after our team replies on WhatsApp.
      </p>

      <div aria-live="polite">
        {stage.kind === "unavailable" && (
          <Notice tone="warning">
            <p className="font-semibold">Online ordering is not connected yet.</p>
            <p className="mt-1">Please visit one of our outlets to place this order. You can copy your order details below.</p>
            <Button size="sm" variant="outline" className="mt-3" onClick={() => copy(stage.text)}>
              <Copy className="size-4" aria-hidden="true" /> {copied ? "Copied!" : "Copy order details"}
            </Button>
            {process.env.NODE_ENV !== "production" && (
              <p className="mt-3 text-xs opacity-80">
                Developer note: set <code>NEXT_PUBLIC_WHATSAPP_NUMBER</code> in <code>.env.local</code> (or in{" "}
                <code>src/config/site.ts</code>) to enable WhatsApp ordering.
              </p>
            )}
          </Notice>
        )}
      </div>
    </form>
  );
}
