"use client";

import { useId, useState } from "react";
import { Loader2, Store, TicketPercent, X } from "lucide-react";
import { useShownCoupons } from "@/lib/live-config";
import { checkCoupon } from "@/lib/order-client";
import {
  COUPON_CODE_PATTERN,
  SMALL_CAKES_LABEL,
  couponProblem,
  normaliseCouponCode,
  type FulfilmentMethod,
  type PublicCoupon,
} from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { inputClasses } from "@/components/ui/field";
import { cn } from "@/components/ui/cn";

/**
 * Promo code box at checkout. Codes the shop shows on the site are offered
 * with one tap; any other code is checked with the order server. Codes never
 * apply to Mini & Nano Cakes (`smallCakes`: none, some or only those in the cart).
 */
export function PromoCode({
  method,
  coupon,
  onChange,
  onSwitchToPickup,
  smallCakes = "none",
}: {
  method: FulfilmentMethod;
  coupon: PublicCoupon | null;
  onChange: (coupon: PublicCoupon | null) => void;
  onSwitchToPickup: () => void;
  smallCakes?: "none" | "some" | "only";
}) {
  const id = useId();
  const shown = useShownCoupons();
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function apply(raw: string) {
    const code = normaliseCouponCode(raw);
    if (!code) return setError("Please enter a promo code.");
    if (!COUPON_CODE_PATTERN.test(code)) return setError("This promo code isn't valid.");
    setError(null);
    const known = shown.find((item) => item.code === code);
    if (known) {
      onChange(known);
      setInput("");
      return;
    }
    setChecking(true);
    const result = await checkCoupon(code);
    setChecking(false);
    if (result.kind === "valid") {
      onChange(result.coupon);
      setInput("");
      setTyping(false);
    } else {
      setError(result.message);
    }
  }

  if (coupon) {
    const problem =
      smallCakes === "only"
        ? `Promo codes don't apply to ${SMALL_CAKES_LABEL}, so ${coupon.code} takes nothing off this order.`
        : couponProblem(coupon, method);
    const canSwitch = smallCakes !== "only" && coupon.pickupOnly && method !== "pickup";
    return (
      <div
        className={cn(
          "rounded-2xl p-4 ring-1",
          problem ? "bg-orange-50 text-orange-900 ring-orange-200" : "bg-[#eef8f1] text-[#1a5c34] ring-[#bfe3cb]",
        )}
        role="status"
      >
        <div className="flex items-center gap-3">
          <TicketPercent className="size-5 shrink-0" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-mono font-bold tracking-wide">{coupon.code}</span>{" "}
            {problem ? "can't be used yet" : "applied"}
            <span className="block text-xs opacity-80">
              {coupon.percent}% off{coupon.pickupOnly ? " · pickup orders only" : ""}
              {smallCakes === "some" ? ` · not on ${SMALL_CAKES_LABEL}` : ""}
            </span>
          </p>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1.5 text-xs font-semibold underline underline-offset-4"
          >
            <X className="size-3.5" aria-hidden="true" /> Remove
          </button>
        </div>
        {problem && (
          <div className="mt-3 border-t border-orange-200 pt-3">
            <p className="text-sm">{problem}</p>
            {canSwitch && (
              <Button size="sm" variant="primary" className="mt-2.5" onClick={onSwitchToPickup}>
                <Store className="size-4" aria-hidden="true" /> Switch to pickup &amp; save {coupon.percent}%
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }

  // Only Mini & Nano Cakes in the cart: there is nothing a code could take off.
  if (smallCakes === "only") {
    return (
      <p className="flex items-start gap-2.5 rounded-2xl bg-cream-100 p-4 text-xs leading-relaxed text-cocoa-600 ring-1 ring-gold-200/70">
        <TicketPercent className="mt-0.5 size-4 shrink-0 text-gold-600" aria-hidden="true" />
        Promo codes and discounts don&apos;t apply to {SMALL_CAKES_LABEL}.
      </p>
    );
  }

  const offer = shown[0];

  return (
    <div className="space-y-3">
      {offer && (
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-gold-400 bg-gold-50 p-4">
          <TicketPercent className="size-5 shrink-0 text-gold-700" aria-hidden="true" />
          <p className="min-w-0 flex-1 text-sm leading-snug text-cocoa-800">
            <span className="font-bold">
              {offer.percent}% off{offer.pickupOnly ? " on pickup" : ""}
            </span>{" "}
            with code <span className="font-mono font-bold tracking-wide text-cocoa-950">{offer.code}</span>
          </p>
          <Button size="sm" variant="outline" className="shrink-0" onClick={() => apply(offer.code)}>
            Apply
          </Button>
        </div>
      )}

      {typing ? (
        <div>
          <label htmlFor={`${id}-code`} className="text-sm font-bold text-cocoa-900">
            Promo code
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id={`${id}-code`}
              type="text"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              maxLength={24}
              value={input}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              onChange={(event) => {
                setInput(event.target.value.toUpperCase());
                setError(null);
              }}
              onKeyDown={(event) => {
                // Enter applies the code; it must not send the whole order.
                if (event.key === "Enter") {
                  event.preventDefault();
                  void apply(input);
                }
              }}
              placeholder="e.g. SHARIB15"
              className={`${inputClasses} h-12 min-w-0 flex-1 font-mono tracking-wide uppercase`}
            />
            <Button variant="primary" className="h-12 shrink-0" onClick={() => apply(input)} disabled={checking}>
              {checking ? <Loader2 className="size-4 animate-spin" aria-label="Checking" /> : "Apply"}
            </Button>
          </div>
          {error && (
            <p id={`${id}-error`} className="mt-1.5 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setTyping(true)}
          className="text-sm font-semibold text-cocoa-700 underline decoration-gold-400 underline-offset-4 hover:text-cocoa-950"
        >
          Have a promo code?
        </button>
      )}
    </div>
  );
}
