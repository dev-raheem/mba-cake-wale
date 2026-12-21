"use client";

import { useEffect, useState } from "react";
import { Hash, Plus, TicketPercent, Trash2, Truck } from "lucide-react";
import {
  COUPON_CODE_PATTERN,
  MAX_COUPON_PERCENT,
  MAX_DELIVERY_CHARGE,
  ORDER_PREFIX,
  SMALL_CAKES_LABEL,
  normaliseCouponCode,
  type AdminSettings,
  type Coupon,
} from "@/lib/pricing";
import { adminFetch, AdminError } from "./admin-api";
import { adminInput, Card, ErrorNote, Loading, Panel, SaveBar, Toggle } from "./admin-ui";

type Draft = Omit<Coupon, "percent"> & { percent: string; key: number };

let nextKey = 1;
const toDraft = (coupon: Coupon): Draft => ({ ...coupon, percent: String(coupon.percent), key: nextKey++ });
const fromDraft = (draft: Draft): Coupon => ({
  code: normaliseCouponCode(draft.code),
  percent: Number(draft.percent),
  pickupOnly: draft.pickupOnly,
  active: draft.active,
  showOnSite: draft.showOnSite,
});
const sameList = (a: Coupon[], b: Coupon[]) => JSON.stringify(a) === JSON.stringify(b);

function SmallCakeDeliveryCard({ settings, onSaved }: { settings: AdminSettings; onSaved: (charge: number) => void }) {
  const [value, setValue] = useState(String(settings.smallCakeDelivery ?? 0));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const charge = Number(value || 0);
  const dirty = charge !== (settings.smallCakeDelivery ?? 0);

  async function save() {
    setMessage(null);
    if (!Number.isInteger(charge) || charge < 0 || charge > MAX_DELIVERY_CHARGE) {
      return setMessage({ tone: "error", text: `Enter a whole rupee amount from 0 to ${MAX_DELIVERY_CHARGE}.` });
    }
    setSaving(true);
    try {
      await adminFetch("/api/admin/delivery", { method: "PUT", body: JSON.stringify({ smallCakeDelivery: charge }) });
      onSaved(charge);
      setMessage({
        tone: "ok",
        text: charge > 0 ? `Customers now see a ₹${charge} delivery charge.` : "Customers are told the charge on WhatsApp.",
      });
    } catch (caught) {
      setMessage({ tone: "error", text: caught instanceof AdminError ? caught.message : "Couldn't save." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream-100 text-gold-700">
          <Truck className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-sans text-base font-bold text-cocoa-900">{SMALL_CAKES_LABEL}</h3>
          <p className="mt-0.5 text-sm text-cocoa-600">
            No promo codes and no free home delivery on these, automatically. Set the delivery charge customers see at checkout; leave 0
            to tell them on WhatsApp.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="small-cake-delivery" className="text-sm font-semibold text-cocoa-800">
            Delivery charge
          </label>
          <div className="relative mt-1.5 w-32">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-cocoa-500">₹</span>
            <input
              id="small-cake-delivery"
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_DELIVERY_CHARGE}
              step={1}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className={`${adminInput} h-11 pl-7 font-bold tabular-nums`}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={!dirty || saving}
          className="h-11 rounded-full bg-cocoa-900 px-5 text-sm font-bold text-cream-50 hover:bg-cocoa-800 disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save charge"}
        </button>
      </div>
      {message && (
        <p className={message.tone === "ok" ? "mt-3 text-sm font-semibold text-[#1a5c34]" : "mt-3 text-sm font-semibold text-red-700"} role="status">
          {message.text}
        </p>
      )}
    </Card>
  );
}

function OrderNumberCard({ settings, onSaved }: { settings: AdminSettings; onSaved: (next: number) => void }) {
  const [value, setValue] = useState(String(settings.nextOrderNumber));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const next = Number(value);
  const dirty = next !== settings.nextOrderNumber;

  async function save() {
    setMessage(null);
    if (!Number.isInteger(next) || next < 1) return setMessage({ tone: "error", text: "Enter a whole number." });
    setSaving(true);
    try {
      await adminFetch("/api/admin/order-number", { method: "PUT", body: JSON.stringify({ next }) });
      onSaved(next);
      setMessage({ tone: "ok", text: `The next order will be ${ORDER_PREFIX}${next}.` });
    } catch (caught) {
      setMessage({ tone: "error", text: caught instanceof AdminError ? caught.message : "Couldn't save." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream-100 text-gold-700">
          <Hash className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-sans text-base font-bold text-cocoa-900">Order numbers</h3>
          <p className="mt-0.5 text-sm text-cocoa-600">
            {settings.lastOrderNumber
              ? `Last order: ${ORDER_PREFIX}${settings.lastOrderNumber}.`
              : "No numbered orders yet."}{" "}
            Every new order gets the next number.
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="next-order-number" className="text-sm font-semibold text-cocoa-800">
            Next order number
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="font-mono text-sm font-bold whitespace-nowrap text-cocoa-600">{ORDER_PREFIX}</span>
            <input
              id="next-order-number"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className={`${adminInput} h-11 w-32 font-mono font-bold tabular-nums`}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={!dirty || saving}
          className="h-11 rounded-full bg-cocoa-900 px-5 text-sm font-bold text-cream-50 hover:bg-cocoa-800 disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save number"}
        </button>
      </div>
      {message && (
        <p className={message.tone === "ok" ? "mt-3 text-sm font-semibold text-[#1a5c34]" : "mt-3 text-sm font-semibold text-red-700"} role="status">
          {message.text}
        </p>
      )}
    </Card>
  );
}

export function OffersPanel() {
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    adminFetch<AdminSettings>("/api/admin/settings")
      .then((data) => {
        if (cancelled) return;
        setSettings(data);
        setDrafts(data.coupons.map(toDraft));
        setLoadError(null);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setLoadError(caught instanceof AdminError ? caught.message : "Couldn't load offers.");
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const edit = (key: number, patch: Partial<Draft>) =>
    setDrafts((current) => current.map((draft) => (draft.key === key ? { ...draft, ...patch } : draft)));

  const current = drafts.map(fromDraft);
  const changes = settings ? (sameList(current, settings.coupons) ? 0 : Math.max(1, Math.abs(current.length - settings.coupons.length))) : 0;

  async function save() {
    setError(null);
    setNotice(null);
    const seen = new Set<string>();
    for (const coupon of current) {
      if (!COUPON_CODE_PATTERN.test(coupon.code)) return setError(`"${coupon.code || "(empty)"}": use 3–20 letters or numbers, no spaces.`);
      if (seen.has(coupon.code)) return setError(`${coupon.code} is listed twice.`);
      seen.add(coupon.code);
      if (!Number.isInteger(coupon.percent) || coupon.percent < 1 || coupon.percent > MAX_COUPON_PERCENT) {
        return setError(`${coupon.code}: discount must be a whole number from 1 to ${MAX_COUPON_PERCENT}%.`);
      }
    }
    setSaving(true);
    try {
      const result = await adminFetch<{ coupons: Coupon[] }>("/api/admin/coupons", { method: "PUT", body: JSON.stringify({ coupons: current }) });
      setSettings((value) => (value ? { ...value, coupons: result.coupons } : value));
      setDrafts(result.coupons.map(toDraft));
      setNotice("Offers saved. Customers see the changes within a minute.");
    } catch (caught) {
      setError(caught instanceof AdminError ? caught.message : "Couldn't save offers.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Panel
      title="Offers & promo codes"
      description="Customers type a promo code at checkout to get the discount on their items total. Turn a code off any time without deleting it."
      actions={
        settings && (
          <button
            type="button"
            onClick={() =>
              setDrafts((list) => [...list, toDraft({ code: "", percent: 10, pickupOnly: false, active: true, showOnSite: false })])
            }
            className="inline-flex h-10 items-center gap-2 rounded-full bg-cocoa-900 px-4 text-sm font-bold text-cream-50 hover:bg-cocoa-800"
          >
            <Plus className="size-4" aria-hidden="true" /> Add promo code
          </button>
        )
      }
    >
      {loadError ? (
        <ErrorNote message={loadError} onRetry={() => setReload((value) => value + 1)} />
      ) : !settings ? (
        <Loading label="Loading offers…" />
      ) : (
        <>
          {notice && (
            <p className="rounded-2xl bg-[#eef8f1] p-4 text-sm font-semibold text-[#1a5c34] ring-1 ring-[#bfe3cb]" role="status">
              {notice}
            </p>
          )}
          {error && <ErrorNote message={error} />}

          {drafts.length === 0 ? (
            <Card className="py-10 text-center text-sm text-cocoa-600">No promo codes. Press “Add promo code” to create one.</Card>
          ) : (
            <ul className="grid gap-4 lg:grid-cols-2">
              {drafts.map((draft) => (
                <li key={draft.key}>
                  <Card className={draft.active ? "" : "opacity-75"}>
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-700 ring-1 ring-gold-200">
                        <TicketPercent className="size-5" aria-hidden="true" />
                      </span>
                      <div className="grid min-w-0 flex-1 grid-cols-[1fr_6.5rem] gap-3">
                        <div>
                          <label htmlFor={`code-${draft.key}`} className="text-xs font-semibold text-cocoa-600">
                            Code
                          </label>
                          <input
                            id={`code-${draft.key}`}
                            type="text"
                            autoCapitalize="characters"
                            spellCheck={false}
                            maxLength={20}
                            value={draft.code}
                            onChange={(event) => edit(draft.key, { code: normaliseCouponCode(event.target.value) })}
                            placeholder="e.g. DIWALI10"
                            className={`${adminInput} mt-1 h-11 font-mono font-bold tracking-wide uppercase`}
                          />
                        </div>
                        <div>
                          <label htmlFor={`percent-${draft.key}`} className="text-xs font-semibold text-cocoa-600">
                            Discount
                          </label>
                          <div className="relative mt-1">
                            <input
                              id={`percent-${draft.key}`}
                              type="number"
                              inputMode="numeric"
                              min={1}
                              max={MAX_COUPON_PERCENT}
                              value={draft.percent}
                              onChange={(event) => edit(draft.key, { percent: event.target.value })}
                              className={`${adminInput} h-11 pr-8 font-bold tabular-nums`}
                            />
                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm font-bold text-cocoa-500">%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 divide-y divide-gold-200/60 border-t border-gold-200/60">
                      <Toggle checked={draft.active} onChange={(active) => edit(draft.key, { active })} label="On" hint="Customers can use this code" />
                      <Toggle
                        checked={draft.pickupOnly}
                        onChange={(pickupOnly) => edit(draft.key, { pickupOnly })}
                        label="Pickup orders only"
                        hint="Not for home delivery"
                      />
                      <Toggle
                        checked={draft.showOnSite}
                        onChange={(showOnSite) => edit(draft.key, { showOnSite })}
                        label="Show at checkout"
                        hint="Off: only people who know the code can use it"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setDrafts((list) => list.filter((item) => item.key !== draft.key))}
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-red-700 hover:text-red-800"
                    >
                      <Trash2 className="size-4" aria-hidden="true" /> Delete code
                    </button>
                  </Card>
                </li>
              ))}
            </ul>
          )}

          <SmallCakeDeliveryCard
            settings={settings}
            onSaved={(charge) => setSettings((value) => (value ? { ...value, smallCakeDelivery: charge } : value))}
          />
          <OrderNumberCard
            settings={settings}
            onSaved={(next) => setSettings((value) => (value ? { ...value, nextOrderNumber: next } : value))}
          />
          <div className="h-20" aria-hidden="true" />
        </>
      )}
      <SaveBar
        changes={changes}
        saving={saving}
        onSave={save}
        onDiscard={() => settings && setDrafts(settings.coupons.map(toDraft))}
        label="Save offers"
      />
    </Panel>
  );
}
