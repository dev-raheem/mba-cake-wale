"use client";

/** Talking to the order server from the browser: placing orders and checking promo codes. */

import type { OrderRequest, OrderResponse, PricedItem, PublicCoupon } from "@/lib/pricing";

const TIMEOUT_MS = 8000;

async function post(path: string, body: unknown): Promise<{ status: number; data: unknown } | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data: unknown = await response.json().catch(() => null);
    return { status: response.status, data };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

function isPricedItem(value: unknown): value is PricedItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.name === "string" && typeof item.variant === "string" && isNumber(item.quantity) && isNumber(item.lineTotal);
}

function isOrderResponse(value: unknown): value is OrderResponse {
  if (!value || typeof value !== "object") return false;
  const order = value as Record<string, unknown>;
  return (
    typeof order.orderNo === "string" &&
    Array.isArray(order.items) &&
    order.items.every(isPricedItem) &&
    isNumber(order.subtotal) &&
    isNumber(order.discount) &&
    isNumber(order.total)
  );
}

export type PlaceOrderResult =
  | { kind: "placed"; order: OrderResponse }
  /** The server said no (e.g. an item was removed): retrying won't help. */
  | { kind: "rejected"; message: string }
  /** Offline, timed out or server error: worth trying again later. */
  | { kind: "unreachable" };

export async function placeOrder(request: OrderRequest): Promise<PlaceOrderResult> {
  const result = await post("/api/orders", request);
  if (!result || result.status >= 500 || result.status === 429 || result.status === 404) return { kind: "unreachable" };
  if (result.status < 300 && isOrderResponse(result.data)) return { kind: "placed", order: result.data };
  const message =
    result.data && typeof result.data === "object" && typeof (result.data as { error?: unknown }).error === "string"
      ? (result.data as { error: string }).error
      : "Something went wrong.";
  return result.status >= 400 ? { kind: "rejected", message } : { kind: "unreachable" };
}

export type CouponCheck = { kind: "valid"; coupon: PublicCoupon } | { kind: "invalid"; message: string };

export async function checkCoupon(code: string): Promise<CouponCheck> {
  const result = await post("/api/coupons/check", { code });
  const data = (result?.data ?? null) as { coupon?: PublicCoupon; error?: string } | null;
  if (result && result.status === 200 && data?.coupon && typeof data.coupon.code === "string") {
    return { kind: "valid", coupon: data.coupon };
  }
  if (!result || result.status >= 500 || (result.status === 404 && !data?.error)) {
    return { kind: "invalid", message: "Couldn't check the code right now. Please try again, or mention it in your WhatsApp message." };
  }
  return { kind: "invalid", message: data?.error ?? "This promo code isn't valid." };
}
