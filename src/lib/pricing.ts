/**
 * Prices, promo codes and order numbers, shared by the website and the
 * order server (worker/). Keep this file free of browser-only code and of
 * imports that read `process.env`: the server imports it too.
 */

import type { CategoryId, ProductVariant } from "../data/catalog-types";
import { findLiveProduct, type CatalogChanges } from "./catalog";

/* ── Prices ─────────────────────────────────────────────────────────────── */

/** Prices changed from the admin page, by `priceKey`. Missing keys use the catalogue price. */
export type PriceOverrides = Record<string, number>;

export const priceKey = (slug: string, variantId: string) => `${slug}::${variantId}`;

export function unitPrice(overrides: PriceOverrides | null | undefined, slug: string, variant: ProductVariant): number {
  const override = overrides?.[priceKey(slug, variant.id)];
  return typeof override === "number" && override > 0 ? override : variant.price;
}

export const MIN_PRICE = 1;
export const MAX_PRICE = 100_000;

/* ── Mini & Nano Cakes ──────────────────────────────────────────────────── */

/**
 * No discounts or promo codes and no free home delivery on these: customers
 * buy them at an outlet, or pay a delivery charge (set on the admin page;
 * 0 means our team tells the customer the charge on WhatsApp).
 */
export const SMALL_CAKE_CATEGORIES: CategoryId[] = ["mini", "nano"];
export const SMALL_CAKES_LABEL = "Mini & Nano Cakes";
export const isSmallCake = (category: CategoryId) => SMALL_CAKE_CATEGORIES.includes(category);
export const MAX_DELIVERY_CHARGE = 2_000;

/* ── Promo codes ────────────────────────────────────────────────────────── */

export interface Coupon {
  /** Upper-case letters and digits, e.g. "SHARIB15". */
  code: string;
  /** Whole-number discount on the items total, 1–90. */
  percent: number;
  /** Only for orders picked up from an outlet (not home delivery). */
  pickupOnly: boolean;
  /** Customers can use it. */
  active: boolean;
  /** Shown to every customer at checkout (otherwise only people who know the code can use it). */
  showOnSite: boolean;
}

/** What customers are told about a code. */
export type PublicCoupon = Pick<Coupon, "code" | "percent" | "pickupOnly">;

export const COUPON_CODE_PATTERN = /^[A-Z0-9]{3,20}$/;
export const MAX_COUPON_PERCENT = 90;

export function normaliseCouponCode(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}

export function toPublicCoupon({ code, percent, pickupOnly }: Coupon): PublicCoupon {
  return { code, percent, pickupOnly };
}

export type FulfilmentMethod = "delivery" | "pickup";

/** Why a code can't be used for this order, or null when it can. */
export function couponProblem(coupon: PublicCoupon, method: FulfilmentMethod): string | null {
  if (coupon.pickupOnly && method !== "pickup") return `${coupon.code} works on pickup orders only, not on home delivery.`;
  return null;
}

/** The discount on the items a code can be used on (`eligibleTotal`: everything except Mini & Nano Cakes). */
export function couponDiscount(eligibleTotal: number, coupon: PublicCoupon | null, method: FulfilmentMethod): number {
  if (!coupon || couponProblem(coupon, method)) return 0;
  return Math.round((eligibleTotal * coupon.percent) / 100);
}

/* ── Orders ─────────────────────────────────────────────────────────────── */

/** Order numbers read "MCW-SHK-500", "MCW-SHK-501", … */
export const ORDER_PREFIX = "MCW-SHK-";

export const formatOrderNumber = (sequence: number) => `${ORDER_PREFIX}${sequence}`;

/**
 * Used only if the order server can't be reached: "MCW-SHK-W" and five
 * random characters, so it never clashes with the numbered orders.
 */
export const FALLBACK_ORDER_PATTERN = /^MCW-SHK-W[A-Z2-9]{5}$/;

export function fallbackOrderNumber(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `${ORDER_PREFIX}W${Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("")}`;
}

export type OrderStatus = "new" | "confirmed" | "completed" | "cancelled";
export const ORDER_STATUSES: OrderStatus[] = ["new", "confirmed", "completed", "cancelled"];

export interface OrderRequestItem {
  slug: string;
  variantId: string;
  quantity: number;
  message?: string;
}

/** What the website sends to POST /api/orders. */
export interface OrderRequest {
  /** Random id made by the browser for this checkout. Sending again with it updates the same order. */
  clientRef: string;
  name: string;
  /** 10-digit mobile number. */
  phone: string;
  method: FulfilmentMethod;
  address?: string;
  landmark?: string;
  pickupOutlet?: string;
  /** YYYY-MM-DD and HH:MM. */
  date: string;
  time: string;
  notes?: string;
  items: OrderRequestItem[];
  coupon?: string;
  /** Only when catching up on an order that went out on WhatsApp while the server was unreachable. */
  fallbackNo?: string;
  placedAt?: string;
}

export interface PricedItem {
  slug: string;
  variantId: string;
  name: string;
  variant: string;
  quantity: number;
  price: number;
  lineTotal: number;
  message?: string;
  /** Mini & Nano Cakes: no promo codes, no free delivery. */
  noOffers?: boolean;
}

/** What POST /api/orders returns: the order number and the server's prices. */
export interface OrderResponse {
  orderNo: string;
  items: PricedItem[];
  subtotal: number;
  discount: number;
  /** True when a delivery charge applies (home delivery with Mini & Nano Cakes). */
  deliveryCharged: boolean;
  /** The charge, when the shop has set one; 0 means our team tells the customer. */
  deliveryCharge: number;
  total: number;
  coupon: PublicCoupon | null;
  /** Set when a promo code was sent but could not be used. */
  couponError?: string;
}

/** Prices order lines from the catalogue and the admin's changes. Unknown and hidden products are skipped. */
export function priceItems(
  items: OrderRequestItem[],
  overrides: PriceOverrides | null | undefined,
  catalog: CatalogChanges | null | undefined,
): PricedItem[] {
  const priced: PricedItem[] = [];
  for (const item of items) {
    const product = findLiveProduct(catalog, item.slug);
    const variant = product?.variants.find((entry) => entry.id === item.variantId);
    if (!product || !variant || product.hidden) continue;
    const price = unitPrice(overrides, product.slug, variant);
    priced.push({
      slug: product.slug,
      variantId: variant.id,
      name: product.name,
      variant: variant.label,
      quantity: item.quantity,
      price,
      lineTotal: price * item.quantity,
      ...(item.message ? { message: item.message } : {}),
      ...(isSmallCake(product.category) ? { noOffers: true } : {}),
    });
  }
  return priced;
}

export interface OrderTotals {
  subtotal: number;
  /** Items a promo code can be used on. */
  eligibleTotal: number;
  discount: number;
  deliveryCharged: boolean;
  deliveryCharge: number;
  total: number;
}

/** `smallCakeDelivery`: the shop's delivery charge for Mini & Nano Cakes (0: told on WhatsApp). */
export function orderTotals(
  items: Pick<PricedItem, "lineTotal" | "noOffers">[],
  coupon: PublicCoupon | null,
  method: FulfilmentMethod,
  smallCakeDelivery = 0,
): OrderTotals {
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const eligibleTotal = items.reduce((sum, item) => sum + (item.noOffers ? 0 : item.lineTotal), 0);
  const discount = couponDiscount(eligibleTotal, coupon, method);
  const deliveryCharged = method === "delivery" && items.some((item) => item.noOffers);
  const deliveryCharge = deliveryCharged ? Math.max(0, Math.round(smallCakeDelivery)) : 0;
  return { subtotal, eligibleTotal, discount, deliveryCharged, deliveryCharge, total: subtotal - discount + deliveryCharge };
}

/* ── Admin ──────────────────────────────────────────────────────────────── */

export interface AdminOrder extends Omit<OrderResponse, "coupon" | "couponError" | "orderNo"> {
  orderNo: string;
  createdAt: string;
  name: string;
  phone: string;
  method: FulfilmentMethod;
  address?: string;
  landmark?: string;
  pickupOutlet?: string;
  date: string;
  time: string;
  notes?: string;
  couponCode?: string;
  couponPercent?: number;
  status: OrderStatus;
}

export interface AdminStats {
  todayCount: number;
  todayTotal: number;
  newCount: number;
  allCount: number;
  allTotal: number;
}

export interface AdminCustomer {
  phone: string;
  name: string;
  orders: number;
  total: number;
  lastAt: string;
}

export interface AdminSettings {
  prices: PriceOverrides;
  catalog: CatalogChanges;
  /** Delivery charge for Mini & Nano Cakes in ₹ (0: our team tells the customer). */
  smallCakeDelivery: number;
  coupons: Coupon[];
  /** The number the next new order will get. */
  nextOrderNumber: number;
  /** The highest number given so far, or null before the first order. */
  lastOrderNumber: number | null;
}
