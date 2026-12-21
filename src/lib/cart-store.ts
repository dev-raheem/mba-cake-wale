"use client";

/**
 * Cart persisted in localStorage, exposed to React via useSyncExternalStore.
 * Only product slugs, variant ids, quantities and messages are stored. Names
 * and prices come from the live catalogue (admin changes included), so
 * changes apply immediately and hidden or removed products disappear from
 * carts.
 */

import { useMemo, useSyncExternalStore } from "react";
import type { Product, ProductVariant } from "@/data/catalog-types";
import { findLiveProduct, type CatalogChanges } from "@/lib/catalog";
import { useCatalogChanges, useLivePrices } from "@/lib/live-config";
import { isSmallCake, unitPrice, type PriceOverrides } from "@/lib/pricing";

const STORAGE_KEY = "mba-cake-wale.cart.v1";
export const MAX_QUANTITY = 20;
export const MAX_MESSAGE_LENGTH = 40;

export interface CartLine {
  slug: string;
  variantId: string;
  quantity: number;
  /** Message written on the cake, if any. */
  message?: string;
}

export interface ResolvedCartLine extends CartLine {
  key: string;
  product: Product;
  variant: ProductVariant;
  /** Price of one, after any admin price change. */
  unitPrice: number;
  lineTotal: number;
  /** Mini & Nano Cakes: no promo codes, no free delivery. */
  noOffers: boolean;
}

const EMPTY: CartLine[] = [];
let cache: CartLine[] | null = null;
const listeners = new Set<() => void>();

export function lineKey(line: Pick<CartLine, "slug" | "variantId" | "message">): string {
  return `${line.slug}::${line.variantId}::${line.message ?? ""}`;
}

function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.round(quantity)));
}

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.slug === "string" &&
    typeof line.variantId === "string" &&
    typeof line.quantity === "number" &&
    (line.message === undefined || typeof line.message === "string")
  );
}

function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed.filter(isCartLine).map((line) => ({ ...line, quantity: clampQuantity(line.quantity) }));
  } catch {
    return EMPTY;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function write(next: CartLine[]) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be full or blocked (private mode). The cart still works for this visit.
  }
  emit();
}

function getSnapshot(): CartLine[] {
  if (cache === null) cache = readStorage();
  return cache;
}

function getServerSnapshot(): CartLine[] {
  return EMPTY;
}

function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY) {
    cache = readStorage();
    emit();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/* ── Actions ────────────────────────────────────────────────────────────── */

export function addToCart(input: CartLine) {
  const message = input.message?.trim().slice(0, MAX_MESSAGE_LENGTH) || undefined;
  const line: CartLine = { ...input, message, quantity: clampQuantity(input.quantity) };
  const key = lineKey(line);
  const current = getSnapshot();
  const existing = current.find((item) => lineKey(item) === key);
  write(
    existing
      ? current.map((item) =>
          lineKey(item) === key ? { ...item, quantity: clampQuantity(item.quantity + line.quantity) } : item,
        )
      : [...current, line],
  );
}

export function setQuantity(key: string, quantity: number) {
  write(getSnapshot().map((item) => (lineKey(item) === key ? { ...item, quantity: clampQuantity(quantity) } : item)));
}

export function removeFromCart(key: string) {
  write(getSnapshot().filter((item) => lineKey(item) !== key));
}

export function clearCart() {
  write(EMPTY);
}

/* ── Hooks ──────────────────────────────────────────────────────────────── */

export function useCartLines(): CartLine[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Cart lines joined with catalogue data. Unknown, hidden and removed products are skipped. */
export function resolveCart(
  lines: CartLine[],
  prices?: PriceOverrides,
  catalog?: CatalogChanges | null,
): { items: ResolvedCartLine[]; subtotal: number; count: number } {
  const items: ResolvedCartLine[] = [];
  for (const line of lines) {
    const product = findLiveProduct(catalog, line.slug);
    const variant = product?.variants.find((item) => item.id === line.variantId);
    if (!product || !variant || product.hidden) continue;
    const price = unitPrice(prices, product.slug, variant);
    items.push({
      ...line,
      key: lineKey(line),
      product,
      variant,
      unitPrice: price,
      lineTotal: price * line.quantity,
      noOffers: isSmallCake(product.category),
    });
  }
  return {
    items,
    subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0),
    count: items.reduce((sum, item) => sum + item.quantity, 0),
  };
}

export function useCart() {
  const lines = useCartLines();
  const prices = useLivePrices();
  const catalog = useCatalogChanges();
  return useMemo(() => resolveCart(lines, prices, catalog), [lines, prices, catalog]);
}

const noopSubscribe = () => () => {};

/** False during server rendering and hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
