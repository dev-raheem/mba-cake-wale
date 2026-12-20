"use client";

import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import { Copy, Info, Store, Truck, UserRound } from "lucide-react";
import { isWhatsAppConfigured, siteConfig } from "@/config/site";
import { formatOutletAddress, mainOutlets } from "@/data/outlets";
import { formatMobile, login, newOrderNumber, saveOrder, useCustomer } from "@/lib/account-store";
import { clearCart, type ResolvedCartLine } from "@/lib/cart-store";
import { formatPrice, todayIsoDate } from "@/lib/format";
import { normaliseIndianMobile, validateMobile, validateName, validateRequiredText } from "@/lib/validation";
import { buildOrderMessage, whatsappUrl, type FulfilmentMethod } from "@/lib/whatsapp";
import { Button, ExternalButton } from "@/components/ui/button";
import { Field, fieldAria, inputClasses, Notice } from "@/components/ui/field";
import { cn } from "@/components/ui/cn";
import { WhatsAppIcon } from "@/components/ui/social-icons";

type Values = {
  name: string;
  phone: string;
  method: FulfilmentMethod;
  address: string;
  landmark: string;
  outletId: string;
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
  } else if (!mainOutlets.some((outlet) => outlet.id === values.outletId)) {
    errors.outletId = "Please choose a pickup outlet.";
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

type Stage = { kind: "form" } | { kind: "sent"; url: string } | { kind: "unavailable"; text: string };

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
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  // Rendered only in the browser (see CartView), so reading the clock here is safe.
  const today = useMemo(() => todayIsoDate(), []);
  // One number per order: kept while details are edited, so a re-send updates the same order.
  const [orderNumber] = useState(newOrderNumber);
  // A logged-in customer's name and number are filled in; "Change" shows the fields again.
  const [editingContact, setEditingContact] = useState(!customer);
  const [values, setValues] = useState<Values>({
    name: customer?.name ?? "",
    phone: customer?.phone ?? "",
    method: "delivery",
    address: "",
    landmark: "",
    outletId: mainOutlets[0]?.id ?? "",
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

  const outlet = mainOutlets.find((item) => item.id === values.outletId);
  const message = useMemo(
    () =>
      buildOrderMessage(
        {
          orderNumber,
          name: values.name || "—",
          phone: normaliseIndianMobile(values.phone) ?? values.phone,
          method: values.method,
          address: values.address,
          landmark: values.landmark,
          pickupOutlet: outlet ? `${outlet.label}: ${formatOutletAddress(outlet)}` : undefined,
          date: values.date || "—",
          time: values.time || "—",
          notes: values.notes,
        },
        items,
        subtotal,
      ),
    [orderNumber, values, outlet, items, subtotal],
  );

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(values, todayIsoDate());
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0] as keyof Values | undefined;
    if (firstInvalid) {
      const target =
        firstInvalid === "outletId"
          ? formRef.current?.querySelector<HTMLElement>(`input[name="${f("outletId")}"]`)
          : formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(f(firstInvalid))}`);
      if (firstInvalid === "name" || firstInvalid === "phone") {
        // The fields are hidden while "Ordering as" shows: reveal them, then focus.
        setEditingContact(true);
        requestAnimationFrame(() => target?.focus());
      } else {
        target?.focus();
      }
      return;
    }
    // Log the customer in with these details and keep the order in their history.
    const phone = normaliseIndianMobile(values.phone) ?? values.phone;
    login({ name: values.name, phone });
    saveOrder({
      orderNo: orderNumber,
      phone,
      name: values.name.trim(),
      placedAt: new Date().toISOString(),
      items: items.map((item) => ({
        slug: item.slug,
        variantId: item.variantId,
        name: item.product.name,
        variant: item.variant.label,
        quantity: item.quantity,
        price: item.variant.price,
        lineTotal: item.lineTotal,
        message: item.message,
      })),
      total: subtotal,
      method: values.method,
      ...(values.method === "delivery"
        ? { address: values.address.trim(), landmark: values.landmark.trim() || undefined }
        : { pickupOutlet: outlet ? `${outlet.label}: ${formatOutletAddress(outlet)}` : undefined }),
      date: values.date,
      time: values.time,
      notes: values.notes.trim() || undefined,
    });
    const url = whatsappUrl(message);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
      setStage({ kind: "sent", url });
    } else {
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
          <p className="text-base font-bold">Almost done: please tap “Send” in WhatsApp.</p>
          <p className="mt-1 font-semibold">
            Your order number: <span className="font-mono tracking-wide whitespace-nowrap">{orderNumber}</span>
          </p>
          <p className="mt-2">
            WhatsApp has opened with your order details. Your order reaches us only after you send that message, and it is
            confirmed when our team replies.
          </p>
        </Notice>
        <ExternalButton href={stage.url} variant="whatsapp" size="lg" className="w-full">
          <WhatsAppIcon className="size-5" /> Open WhatsApp again
        </ExternalButton>
        <Button
          size="lg"
          variant="outline"
          className="w-full"
          onClick={() => {
            clearCart();
            onOrderSent(orderNumber);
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
        <fieldset aria-describedby={errors.outletId ? `${f("outletId")}-error` : undefined}>
          <legend className="text-sm font-bold text-cocoa-900">Pickup outlet</legend>
          <div className="mt-2 space-y-3">
            {mainOutlets.map((item) => {
              const selected = values.outletId === item.id;
              return (
                <label
                  key={item.id}
                  className={cn(
                    "flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-600",
                    selected ? "bg-cream-100 ring-2 ring-gold-500" : "bg-white ring-gold-200 hover:ring-gold-400",
                  )}
                >
                  <input
                    type="radio"
                    name={f("outletId")}
                    value={item.id}
                    checked={selected}
                    onChange={() => set("outletId", item.id)}
                    className="mt-1 accent-[#84611c]"
                  />
                  <span>
                    <span className="block text-sm font-bold text-cocoa-900">{item.label}</span>
                    <span className="block text-xs leading-relaxed text-cocoa-600">{formatOutletAddress(item)}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.outletId && (
            <p id={`${f("outletId")}-error`} className="mt-1.5 text-xs font-semibold text-red-700">
              {errors.outletId}
            </p>
          )}
        </fieldset>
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

      <dl className="space-y-2 rounded-2xl bg-cream-100 p-5 text-sm ring-1 ring-gold-200/60">
        <div className="flex justify-between">
          <dt className="text-cocoa-600">Items subtotal</dt>
          <dd className="font-semibold text-cocoa-900">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-cocoa-600">{values.method === "delivery" ? "Delivery" : "Pickup"}</dt>
          <dd className="text-right font-semibold text-cocoa-900">
            {values.method === "delivery" ? "Free in Jaunpur city*" : "Free"}
          </dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-gold-200 pt-3">
          <dt className="font-bold text-cocoa-900">Estimated total</dt>
          <dd className="font-display text-2xl text-cocoa-950">{formatPrice(subtotal)}</dd>
        </div>
        <p className="flex gap-2 pt-1 text-xs leading-relaxed text-cocoa-500">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {values.method === "delivery" ? siteConfig.delivery.terms : "Our team will confirm when your order is ready for pickup."}
        </p>
      </dl>

      <details className="group rounded-2xl ring-1 ring-gold-200/70">
        <summary className="cursor-pointer list-none px-5 py-3.5 text-sm font-semibold text-cocoa-700 marker:hidden">
          <span className="group-open:hidden">Preview WhatsApp message</span>
          <span className="hidden group-open:inline">Hide preview</span>
        </summary>
        <pre className="max-h-72 overflow-auto border-t border-gold-200/70 px-5 py-4 font-sans text-xs leading-relaxed whitespace-pre-wrap text-cocoa-700">
          {message}
        </pre>
      </details>

      {isWhatsAppConfigured ? (
        <Button type="submit" variant="whatsapp" size="lg" className="w-full">
          <WhatsAppIcon className="size-5" /> Send Order on WhatsApp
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
