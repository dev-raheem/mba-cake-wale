"use client";

/**
 * Customer login (name + mobile number, no OTP) and order history.
 *
 * The customer's view of their history is kept in this browser's
 * localStorage only, so nobody can see another customer's orders by typing
 * their number. (Orders also reach the shop's admin page through the order
 * server, which customers can't read from.) Orders are saved per mobile
 * number, so logging in again with the same number on the same phone brings
 * the history back.
 */

import { useSyncExternalStore } from "react";
import { placeOrder } from "@/lib/order-client";
import type { FulfilmentMethod, OrderRequest } from "@/lib/pricing";

const ACCOUNT_KEY = "mba-cake-wale.account.v1";
const ORDERS_KEY = "mba-cake-wale.orders.v1";
/** Oldest orders are dropped beyond this, so storage stays small. */
const MAX_ORDERS = 200;

export interface Customer {
  name: string;
  /** 10-digit Indian mobile number. */
  phone: string;
}

export interface SavedOrderItem {
  slug: string;
  variantId: string;
  name: string;
  variant: string;
  quantity: number;
  price: number;
  lineTotal: number;
  message?: string;
}

export interface SavedOrder {
  orderNo: string;
  /** The customer's 10-digit mobile number. */
  phone: string;
  name: string;
  /** When the order was sent, as an ISO timestamp. */
  placedAt: string;
  items: SavedOrderItem[];
  /** Items total before any promo code. Missing on orders saved before promo codes existed. */
  subtotal?: number;
  discount?: number;
  coupon?: { code: string; percent: number };
  /** Home delivery with Mini & Nano Cakes: a delivery charge applies (amount, or 0 when told by our team). */
  deliveryCharged?: boolean;
  deliveryCharge?: number;
  /** Amount after the promo code (and with any delivery charge). */
  total: number;
  method: FulfilmentMethod;
  address?: string;
  landmark?: string;
  pickupOutlet?: string;
  /** Delivery or pickup date (YYYY-MM-DD) and time (HH:MM). */
  date: string;
  time: string;
  notes?: string;
  /**
   * Set when the order went out on WhatsApp but the order server couldn't be
   * reached: what to send it later, so the shop's admin page gets it too.
   */
  pending?: OrderRequest;
}

/* ── A tiny localStorage-backed store ───────────────────────────────────── */

function createStore<T>(key: string, parse: (raw: unknown) => T, empty: T) {
  let cache: T | undefined;
  const listeners = new Set<() => void>();

  const read = (): T => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? parse(JSON.parse(raw)) : empty;
    } catch {
      return empty;
    }
  };
  const emit = () => listeners.forEach((listener) => listener());
  const onStorage = (event: StorageEvent) => {
    if (event.key === key) {
      cache = read();
      emit();
    }
  };

  return {
    get(): T {
      if (cache === undefined) cache = read();
      return cache;
    },
    set(next: T) {
      cache = next;
      try {
        if (next === empty) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage full or blocked (private mode): keeps working for this visit.
      }
      emit();
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (listeners.size === 1) window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
  };
}

const isString = (value: unknown): value is string => typeof value === "string";
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

function parseCustomer(raw: unknown): Customer | null {
  if (!raw || typeof raw !== "object") return null;
  const { name, phone } = raw as Record<string, unknown>;
  return isString(name) && isString(phone) && /^[6-9]\d{9}$/.test(phone) ? { name, phone } : null;
}

function isSavedOrder(raw: unknown): raw is SavedOrder {
  if (!raw || typeof raw !== "object") return false;
  const order = raw as Record<string, unknown>;
  return (
    isString(order.orderNo) &&
    isString(order.phone) &&
    isString(order.placedAt) &&
    isNumber(order.total) &&
    Array.isArray(order.items) &&
    order.items.every(
      (item) => item && typeof item === "object" && isString(item.name) && isNumber(item.quantity) && isNumber(item.lineTotal),
    )
  );
}

const NO_ORDERS: SavedOrder[] = [];
const accountStore = createStore<Customer | null>(ACCOUNT_KEY, parseCustomer, null);
const ordersStore = createStore<SavedOrder[]>(
  ORDERS_KEY,
  (raw) => (Array.isArray(raw) ? raw.filter(isSavedOrder) : NO_ORDERS),
  NO_ORDERS,
);

/* ── Actions ────────────────────────────────────────────────────────────── */

export function login(customer: Customer) {
  accountStore.set({ name: customer.name.trim().replace(/\s+/g, " "), phone: customer.phone });
}

export function logout() {
  accountStore.set(null);
}

/** Saves an order, or replaces the one with the same order number (when details were edited and sent again). */
export function saveOrder(order: SavedOrder) {
  const others = ordersStore.get().filter((item) => item.orderNo !== order.orderNo);
  ordersStore.set([order, ...others].slice(0, MAX_ORDERS));
}

/**
 * Sends orders that went out on WhatsApp while the order server was
 * unreachable, so they show up on the admin page. Runs quietly on page load.
 */
let syncing = false;
export async function syncPendingOrders() {
  if (syncing) return;
  syncing = true;
  try {
    for (const order of ordersStore.get().filter((item) => item.pending)) {
      const result = await placeOrder(order.pending!);
      if (result.kind === "unreachable") break; // Try again on a later visit.
      // Placed, or refused for good: either way, stop retrying this one.
      ordersStore.set(ordersStore.get().map((item) => (item.orderNo === order.orderNo ? { ...item, pending: undefined } : item)));
    }
  } finally {
    syncing = false;
  }
}

/* ── Hooks ──────────────────────────────────────────────────────────────── */

const serverNull = () => null;
const serverNoOrders = () => NO_ORDERS;

/** The logged-in customer, or null. Always null during server rendering and hydration. */
export function useCustomer(): Customer | null {
  return useSyncExternalStore(accountStore.subscribe, accountStore.get, serverNull);
}

/** All orders saved on this device, newest first. */
export function useAllOrders(): SavedOrder[] {
  return useSyncExternalStore(ordersStore.subscribe, ordersStore.get, serverNoOrders);
}

/** "9876543210" → "+91 98765 43210". */
export function formatMobile(phone: string): string {
  return phone.length === 10 ? `+91 ${phone.slice(0, 5)} ${phone.slice(5)}` : phone;
}

/** First name for greetings, e.g. "Raheem Khan" → "Raheem". */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
