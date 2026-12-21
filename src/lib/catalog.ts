/**
 * Product changes made from the admin page, merged over the catalogue in
 * src/data/products.ts. Shared by the website and the order server
 * (worker/), so keep it free of browser-only code and of `process.env`.
 *
 *  • `edits`: changes to a catalogue product (name, description, photo,
 *    hidden), by slug. Prices are separate (see PriceOverrides).
 *  • `added`: products created on the admin page, with their own sizes
 *    and prices.
 */

import { categories, getCategory, products } from "../data/products";
import type { CategoryId, Product, ProductVariant } from "../data/catalog-types";

export interface ProductEdit {
  name?: string;
  description?: string;
  /** Uploaded photo, "/api/images/<id>". */
  image?: string;
  hidden?: boolean;
}

export interface AddedProduct {
  slug: string;
  name: string;
  description: string;
  category: CategoryId;
  variants: ProductVariant[];
  image?: string;
  hidden?: boolean;
}

export interface CatalogChanges {
  edits: Record<string, ProductEdit>;
  added: AddedProduct[];
}

export const NO_CATALOG_CHANGES: CatalogChanges = { edits: {}, added: [] };

/* ── Limits (checked by the server, shown by the admin page) ────────────── */

export const MAX_NAME_LENGTH = 80;
export const MAX_DESCRIPTION_LENGTH = 400;
export const MAX_VARIANT_LABEL_LENGTH = 24;
export const MAX_VARIANTS = 8;
export const MAX_ADDED_PRODUCTS = 300;

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Addresses under /products/ that are pages of their own (see src/app/products/view). */
export const RESERVED_SLUGS = ["view"];
export const VARIANT_ID_PATTERN = /^[a-z0-9-]{1,24}$/;
export const IMAGE_URL_PATTERN = /^\/api\/images\/[a-f0-9]{16}$/;

/** Categories where a "message on cake" field makes sense. */
const MESSAGE_CATEGORIES: CategoryId[] = ["birthday", "anniversary", "chocolate", "designer", "photo", "mithai", "mini"];

export const categoryIds = categories.map((category) => category.id);
export const isCategoryId = (value: unknown): value is CategoryId =>
  typeof value === "string" && (categoryIds as string[]).includes(value);

/** "Chocolate Truffle Cake" → "chocolate-truffle-cake". */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** A product made on the admin page, in the same shape as catalogue products. */
export function addedToProduct(item: AddedProduct): Product {
  const category = getCategory(item.category);
  return {
    slug: item.slug,
    name: item.name,
    description: item.description,
    details: item.description,
    category: item.category,
    collection: category.collection,
    variants: item.variants as Product["variants"],
    ...(item.image ? { image: item.image } : {}),
    art: category.art,
    ...(MESSAGE_CATEGORIES.includes(item.category) ? { allowsMessage: true } : {}),
    ...(item.category === "photo" ? { needsPhoto: true } : {}),
    ...(item.hidden ? { hidden: true } : {}),
    fromAdmin: true,
  };
}

export function applyEdit(product: Product, edit: ProductEdit | undefined): Product {
  if (!edit) return product;
  return {
    ...product,
    ...(edit.name ? { name: edit.name } : {}),
    ...(edit.description ? { description: edit.description, details: edit.description } : {}),
    ...(edit.image ? { image: edit.image } : {}),
    ...(edit.hidden ? { hidden: true } : {}),
  };
}

/** Every product with the admin's changes, hidden ones included (check `hidden`). */
export function liveProducts(changes: CatalogChanges | null | undefined): Product[] {
  if (!changes) return products;
  return [...products.map((product) => applyEdit(product, changes.edits[product.slug])), ...changes.added.map(addedToProduct)];
}

/** One product with the admin's changes, hidden ones included. */
export function findLiveProduct(changes: CatalogChanges | null | undefined, slug: string): Product | undefined {
  const base = products.find((product) => product.slug === slug);
  if (base) return applyEdit(base, changes?.edits[slug]);
  const added = changes?.added.find((item) => item.slug === slug);
  return added ? addedToProduct(added) : undefined;
}

/** A free slug for a new product: "rose-cake", or "rose-cake-2" when taken. */
export function uniqueSlug(name: string, changes: CatalogChanges): string {
  const base = slugify(name) || "product";
  const taken = new Set([...RESERVED_SLUGS, ...products.map((product) => product.slug), ...changes.added.map((item) => item.slug)]);
  if (!taken.has(base)) return base;
  for (let n = 2; ; n += 1) {
    const candidate = `${base.slice(0, 56)}-${n}`;
    if (!taken.has(candidate)) return candidate;
  }
}
