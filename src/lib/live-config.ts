"use client";

/**
 * Prices, product changes and promo codes set from the admin page, fetched
 * from /api/config.
 *
 * Pages are built ahead of time from the catalogue in src/data/products.ts.
 * In the browser, this store swaps in what the admin has changed (prices,
 * names, photos, hidden products) and adds the products made on the admin
 * page. The last answer is kept in localStorage, so a returning visitor sees
 * the current menu straight away.
 */

import { useMemo, useSyncExternalStore } from "react";
import type { Product, ProductVariant } from "@/data/catalog-types";
import {
  applyEdit,
  IMAGE_URL_PATTERN,
  isCategoryId,
  liveProducts,
  NO_CATALOG_CHANGES,
  type AddedProduct,
  type CatalogChanges,
  type ProductEdit,
} from "@/lib/catalog";
import type { PriceOverrides, PublicCoupon } from "@/lib/pricing";

const CACHE_KEY = "mba-cake-wale.live.v2";

export interface LiveConfig {
  prices: PriceOverrides;
  /** Active promo codes the admin chose to show on the site. */
  coupons: PublicCoupon[];
  catalog: CatalogChanges;
  /** Delivery charge for Mini & Nano Cakes (0: our team tells the customer). */
  smallCakeDelivery: number;
}

const NO_PRICES: PriceOverrides = {};
const NO_COUPONS: PublicCoupon[] = [];

const isText = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const imageOrNothing = (value: unknown) => (typeof value === "string" && IMAGE_URL_PATTERN.test(value) ? { image: value } : {});

/** The server checks everything it stores; this only guards against a broken cache. */
function parseCatalog(raw: unknown): CatalogChanges {
  if (!raw || typeof raw !== "object") return NO_CATALOG_CHANGES;
  const { edits, added } = raw as Record<string, unknown>;
  const cleanEdits: Record<string, ProductEdit> = {};
  if (edits && typeof edits === "object") {
    for (const [slug, value] of Object.entries(edits as Record<string, unknown>)) {
      if (!value || typeof value !== "object") continue;
      const edit = value as Record<string, unknown>;
      cleanEdits[slug] = {
        ...(isText(edit.name) ? { name: edit.name } : {}),
        ...(isText(edit.description) ? { description: edit.description } : {}),
        ...imageOrNothing(edit.image),
        ...(edit.hidden === true ? { hidden: true } : {}),
      };
    }
  }
  const cleanAdded: AddedProduct[] = [];
  for (const value of Array.isArray(added) ? added : []) {
    if (!value || typeof value !== "object") continue;
    const item = value as Record<string, unknown>;
    const variants = (Array.isArray(item.variants) ? item.variants : []).filter(
      (variant): variant is ProductVariant =>
        !!variant && isText(variant.id) && isText(variant.label) && typeof variant.price === "number" && variant.price > 0,
    );
    if (!isText(item.slug) || !isText(item.name) || !isCategoryId(item.category) || variants.length === 0) continue;
    cleanAdded.push({
      slug: item.slug,
      name: item.name,
      description: typeof item.description === "string" ? item.description : "",
      category: item.category,
      variants,
      ...imageOrNothing(item.image),
      ...(item.hidden === true ? { hidden: true } : {}),
    });
  }
  return { edits: cleanEdits, added: cleanAdded };
}

function parse(raw: unknown): LiveConfig | null {
  if (!raw || typeof raw !== "object") return null;
  const { prices, coupons, catalog, smallCakeDelivery } = raw as Record<string, unknown>;
  if (!prices || typeof prices !== "object" || !Array.isArray(coupons)) return null;
  const cleanPrices: PriceOverrides = {};
  for (const [key, value] of Object.entries(prices as Record<string, unknown>)) {
    if (typeof value === "number" && Number.isFinite(value) && value > 0) cleanPrices[key] = value;
  }
  const cleanCoupons = coupons.filter(
    (coupon): coupon is PublicCoupon =>
      !!coupon &&
      typeof coupon === "object" &&
      typeof coupon.code === "string" &&
      typeof coupon.percent === "number" &&
      typeof coupon.pickupOnly === "boolean",
  );
  return {
    prices: cleanPrices,
    coupons: cleanCoupons,
    catalog: parseCatalog(catalog),
    smallCakeDelivery: typeof smallCakeDelivery === "number" && smallCakeDelivery > 0 ? Math.round(smallCakeDelivery) : 0,
  };
}

let cache: LiveConfig | null | undefined;
let requested = false;
/** True once this page load's request has finished (answered or failed). */
let settled = false;
const listeners = new Set<() => void>();

function readCache(): LiveConfig | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? parse(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function getSnapshot(): LiveConfig | null {
  if (cache === undefined) cache = readCache();
  return cache;
}

function load(init?: RequestInit) {
  return fetch("/api/config", { ...init, headers: { accept: "application/json" } })
    .then((response) => (response.ok ? response.json() : null))
    .then((data: unknown) => {
      const next = parse(data);
      if (!next) return;
      cache = next;
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
      } catch {
        /* Storage full or blocked: still used for this visit. */
      }
    })
    .catch(() => {
      /* Offline or no server (e.g. `next dev`): catalogue prices stay. */
    });
}

/** Fetches the live config once per page load. Failures keep the catalogue prices. */
function refresh() {
  if (requested) return;
  requested = true;
  void load().finally(() => {
    settled = true;
    listeners.forEach((listener) => listener());
  });
}

let reloading: Promise<void> | null = null;

/**
 * Asks the server again, skipping the browser's short cache: for a page
 * about a product that was added moments ago.
 */
export function reloadLiveConfig(): Promise<void> {
  reloading ??= load({ cache: "no-store" }).finally(() => {
    settled = true;
    listeners.forEach((listener) => listener());
  });
  return reloading;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  refresh();
  return () => {
    listeners.delete(listener);
  };
}

/** Null during server rendering, hydration, and until the first answer arrives. */
export function useLiveConfig(): LiveConfig | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

/** False until this page load has the server's answer (or the request failed). */
export function useLiveConfigSettled(): boolean {
  return useSyncExternalStore(subscribe, () => settled, () => false);
}

export function useLivePrices(): PriceOverrides {
  return useLiveConfig()?.prices ?? NO_PRICES;
}

export function useShownCoupons(): PublicCoupon[] {
  return useLiveConfig()?.coupons ?? NO_COUPONS;
}

export function useSmallCakeDelivery(): number {
  return useLiveConfig()?.smallCakeDelivery ?? 0;
}

/** The admin's product changes, or null until they are known (server rendering, hydration, first visit). */
export function useCatalogChanges(): CatalogChanges | null {
  return useLiveConfig()?.catalog ?? null;
}

/** A catalogue product with the admin's changes (name, description, photo, hidden). */
export function useLiveProduct(product: Product): Product {
  const changes = useCatalogChanges();
  const edit = changes?.edits[product.slug];
  return useMemo(() => (product.fromAdmin ? product : applyEdit(product, edit)), [product, edit]);
}

/** Every product with the admin's changes, hidden ones included. */
export function useLiveProducts(): Product[] {
  const changes = useCatalogChanges();
  return useMemo(() => liveProducts(changes), [changes]);
}
