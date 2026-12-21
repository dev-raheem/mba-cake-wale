"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { EyeOff, Pencil, Plus, RotateCcw, Search } from "lucide-react";
import type { Product } from "@/data/catalog-types";
import { collections, getCategory, getProduct } from "@/data/products";
import { liveProducts, NO_CATALOG_CHANGES, uniqueSlug, type AddedProduct, type CatalogChanges } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { MAX_PRICE, MIN_PRICE, priceKey, type AdminSettings, type PriceOverrides } from "@/lib/pricing";
import { cn } from "@/components/ui/cn";
import { ProductArt } from "@/components/product/product-art";
import { adminFetch, AdminError } from "./admin-api";
import { adminInput, Card, ErrorNote, Loading, Panel, SaveBar } from "./admin-ui";
import { ProductEditor, type EditorResult, type EditorTarget } from "./product-editor";

interface Saved {
  prices: PriceOverrides;
  catalog: CatalogChanges;
}

type PriceText = Record<string, string>;

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** The price a product's size has now (before unsaved typing). */
function currentPrice(saved: Saved, draft: CatalogChanges, product: Product, variantId: string): number {
  const key = priceKey(product.slug, variantId);
  if (product.fromAdmin) return draft.added.find((item) => item.slug === product.slug)?.variants.find((v) => v.id === variantId)?.price ?? 0;
  const menu = getProduct(product.slug)?.variants.find((variant) => variant.id === variantId)?.price ?? 0;
  return saved.prices[key] ?? menu;
}

/** Turns the draft into what the server stores; throws a readable message when a price is wrong. */
function buildPayload(saved: Saved, draft: CatalogChanges, typed: PriceText): Saved {
  const prices: PriceOverrides = { ...saved.prices };
  const added: AddedProduct[] = draft.added.map((item) => ({ ...item, variants: item.variants.map((variant) => ({ ...variant })) }));
  for (const [key, text] of Object.entries(typed)) {
    const [slug = "", variantId = ""] = key.split("::");
    const price = Number(text);
    const valid = text.trim() !== "" && Number.isInteger(price) && price >= MIN_PRICE && price <= MAX_PRICE;
    const menuProduct = getProduct(slug);
    const addedProduct = added.find((item) => item.slug === slug);
    const name = menuProduct?.name ?? addedProduct?.name ?? slug;
    if (!valid) throw new Error(`${name}: enter a whole rupee price from ${MIN_PRICE} to ${MAX_PRICE.toLocaleString("en-IN")}.`);
    if (menuProduct) {
      const menu = menuProduct.variants.find((variant) => variant.id === variantId)?.price;
      if (menu === undefined) continue;
      if (price === menu) delete prices[key];
      else prices[key] = price;
    } else {
      const variant = addedProduct?.variants.find((entry) => entry.id === variantId);
      if (variant) variant.price = price;
    }
  }
  return { prices, catalog: { edits: draft.edits, added } };
}

function Thumb({ product }: { product: Product }) {
  return (
    <span className="relative block aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-xl bg-cream-100 ring-1 ring-gold-200/70">
      {product.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
        <img src={product.image} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <ProductArt spec={product.art} seed={`admin-${product.slug}`} className="h-full w-full" />
      )}
    </span>
  );
}

export function ProductsPanel() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [draft, setDraft] = useState<CatalogChanges>(NO_CATALOG_CHANGES);
  const [typed, setTyped] = useState<PriceText>({});
  const [filter, setFilter] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [editing, setEditing] = useState<EditorTarget | null>(null);

  useEffect(() => {
    let cancelled = false;
    adminFetch<AdminSettings>("/api/admin/settings")
      .then((settings) => {
        if (cancelled) return;
        const next = { prices: settings.prices, catalog: settings.catalog ?? NO_CATALOG_CHANGES };
        setSaved(next);
        setDraft(next.catalog);
        setLoadError(null);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setLoadError(caught instanceof AdminError ? caught.message : "Couldn't load products.");
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  const all = useMemo(() => liveProducts(draft), [draft]);

  /** Products with unsaved changes. */
  const changed = useMemo(() => {
    const slugs = new Set<string>();
    if (!saved) return slugs;
    for (const [key, text] of Object.entries(typed)) {
      const [slug = "", variantId = ""] = key.split("::");
      const product = all.find((item) => item.slug === slug);
      if (product && Number(text) !== currentPrice(saved, draft, product, variantId)) slugs.add(slug);
    }
    for (const slug of new Set([...Object.keys(draft.edits), ...Object.keys(saved.catalog.edits)])) {
      if (!sameJson(draft.edits[slug], saved.catalog.edits[slug])) slugs.add(slug);
    }
    for (const slug of new Set([...draft.added, ...saved.catalog.added].map((item) => item.slug))) {
      const a = draft.added.find((item) => item.slug === slug);
      const b = saved.catalog.added.find((item) => item.slug === slug);
      if (!sameJson(a, b)) slugs.add(slug);
    }
    return slugs;
  }, [saved, draft, typed, all]);

  async function persist(nextDraft: CatalogChanges, nextTyped: PriceText, message: string): Promise<boolean> {
    if (!saved) return false;
    let payload: Saved;
    try {
      payload = buildPayload(saved, nextDraft, nextTyped);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Please check the prices.");
      return false;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const result = await adminFetch<Saved>("/api/admin/catalog", { method: "PUT", body: JSON.stringify(payload) });
      setSaved(result);
      setDraft(result.catalog);
      setTyped({});
      setNotice(message);
      return true;
    } catch (caught) {
      setError(caught instanceof AdminError ? caught.message : "Couldn't save. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  const closeEditor = useCallback(() => {
    setEditing(null);
    setError(null);
  }, []);

  function openEditor(product: Product) {
    if (!saved) return;
    setError(null);
    if (product.fromAdmin) {
      const added = draft.added.find((item) => item.slug === product.slug);
      if (!added) return;
      // Show any price typed in the list but not saved yet.
      const variants = added.variants.map((variant) => {
        const text = typed[priceKey(added.slug, variant.id)];
        return text !== undefined && Number(text) > 0 ? { ...variant, price: Number(text) } : variant;
      });
      setEditing({ kind: "added", product: { ...added, variants } });
      return;
    }
    const base = getProduct(product.slug);
    if (!base) return;
    setEditing({
      kind: "menu",
      base,
      edit: draft.edits[base.slug],
      prices: base.variants.map((variant) => {
        const key = priceKey(base.slug, variant.id);
        return { id: key, label: variant.label, price: typed[key] ?? String(currentPrice(saved, draft, base, variant.id)) };
      }),
    });
  }

  async function saveFromEditor(result: EditorResult) {
    let nextDraft: CatalogChanges;
    let nextTyped: PriceText = { ...typed };
    let message: string;
    if (result.kind === "menu") {
      const edits = { ...draft.edits };
      if (Object.keys(result.edit).length > 0) edits[result.slug] = result.edit;
      else delete edits[result.slug];
      nextDraft = { ...draft, edits };
      nextTyped = { ...nextTyped, ...result.prices };
      message = `${result.edit.name ?? getProduct(result.slug)?.name ?? "Product"} saved. The website shows it within a minute.`;
    } else {
      const slug = result.product.slug ?? uniqueSlug(result.product.name, draft);
      const product: AddedProduct = { ...result.product, slug };
      // The editor's prices are final for this product.
      for (const key of Object.keys(nextTyped)) if (key.startsWith(`${slug}::`)) delete nextTyped[key];
      const exists = draft.added.some((item) => item.slug === slug);
      nextDraft = {
        ...draft,
        added: exists ? draft.added.map((item) => (item.slug === slug ? product : item)) : [...draft.added, product],
      };
      message = exists
        ? `${product.name} saved. The website shows it within a minute.`
        : `${product.name} added. It appears on the website within a minute${product.hidden ? " (hidden for now)" : ""}.`;
    }
    if (await persist(nextDraft, nextTyped, message)) setEditing(null);
  }

  async function deleteAdded(slug: string) {
    const product = draft.added.find((item) => item.slug === slug);
    if (!product || !window.confirm(`Delete “${product.name}” from the website? This can't be undone.`)) return;
    const nextTyped = Object.fromEntries(Object.entries(typed).filter(([key]) => !key.startsWith(`${slug}::`)));
    const ok = await persist({ ...draft, added: draft.added.filter((item) => item.slug !== slug) }, nextTyped, `${product.name} deleted.`);
    if (ok) setEditing(null);
  }

  const term = filter.trim().toLowerCase();
  const visible = all.filter(
    (product) =>
      !term ||
      product.name.toLowerCase().includes(term) ||
      getCategory(product.category).name.toLowerCase().includes(term) ||
      (getProduct(product.slug)?.name.toLowerCase().includes(term) ?? false),
  );
  const hiddenCount = all.filter((product) => product.hidden).length;

  return (
    <Panel
      title="Products"
      description={
        <>
          Change prices right here and press Save. Tap <span className="font-semibold">Edit</span> to change a product&apos;s name,
          photo or description, or to hide it. New products appear on the website within a minute.{" "}
          {hiddenCount > 0 && (
            <span className="font-semibold text-cocoa-800">
              {hiddenCount} {hiddenCount === 1 ? "product is" : "products are"} hidden.
            </span>
          )}
        </>
      }
      actions={
        saved && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setEditing({ kind: "new" });
            }}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-cocoa-900 px-5 text-sm font-bold text-cream-50 shadow-soft hover:bg-cocoa-800"
          >
            <Plus className="size-4" aria-hidden="true" /> Add product
          </button>
        )
      }
    >
      {loadError ? (
        <ErrorNote message={loadError} onRetry={() => setReload((value) => value + 1)} />
      ) : !saved ? (
        <Loading label="Loading products…" />
      ) : (
        <>
          {notice && (
            <p className="rounded-2xl bg-[#eef8f1] p-4 text-sm font-semibold text-[#1a5c34] ring-1 ring-[#bfe3cb]" role="status">
              {notice}
            </p>
          )}
          {error && !editing && <ErrorNote message={error} />}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-cocoa-400" aria-hidden="true" />
            <label htmlFor="product-search" className="sr-only">
              Find a product
            </label>
            <input
              id="product-search"
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Find a product or category"
              className={`${adminInput} h-12 pl-10`}
            />
          </div>

          {collections.map((collection) => {
            const list = visible.filter((product) => product.collection === collection.id);
            if (list.length === 0) return null;
            return (
              <div key={collection.id} className="space-y-3">
                <h3 className="pt-2 font-sans text-xs font-bold tracking-[0.22em] text-gold-700 uppercase">{collection.name}</h3>
                <ul className="grid gap-3 lg:grid-cols-2">
                  {list.map((product) => {
                    const menu = getProduct(product.slug);
                    return (
                      <li key={product.slug}>
                        <Card className={cn("p-4 sm:p-5", product.hidden && "bg-cream-100/80")}>
                          <div className="flex items-start gap-3">
                            <Thumb product={product} />
                            <div className="min-w-0 flex-1">
                              <p className={cn("font-bold leading-snug text-cocoa-900", product.hidden && "text-cocoa-500")}>{product.name}</p>
                              <p className="text-xs text-cocoa-500">
                                {getCategory(product.category).name}
                                {product.fromAdmin && " · added by you"}
                              </p>
                              {product.hidden && (
                                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-cocoa-900/10 px-2 py-0.5 text-[11px] font-bold text-cocoa-700">
                                  <EyeOff className="size-3" aria-hidden="true" /> Hidden
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => openEditor(product)}
                              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-cocoa-800 ring-1 ring-gold-300 hover:bg-cream-100"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" /> Edit
                            </button>
                          </div>
                          <div className="mt-3 space-y-2">
                            {product.variants.map((variant) => {
                              const key = priceKey(product.slug, variant.id);
                              const current = currentPrice(saved, draft, product, variant.id);
                              const value = typed[key] ?? String(current);
                              const edited = Number(value) !== current;
                              const menuPrice = menu?.variants.find((entry) => entry.id === variant.id)?.price;
                              const differsFromMenu = menuPrice !== undefined && Number(value) !== menuPrice;
                              return (
                                <div key={variant.id} className="flex items-center gap-3">
                                  <label htmlFor={`price-${key}`} className="w-20 shrink-0 text-sm font-semibold text-cocoa-800">
                                    {variant.label}
                                  </label>
                                  <div className="relative w-32 shrink-0">
                                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-cocoa-500">₹</span>
                                    <input
                                      id={`price-${key}`}
                                      type="number"
                                      inputMode="numeric"
                                      min={MIN_PRICE}
                                      max={MAX_PRICE}
                                      step={1}
                                      value={value}
                                      onChange={(event) => setTyped((current) => ({ ...current, [key]: event.target.value }))}
                                      className={cn(adminInput, "h-11 pl-7 font-semibold tabular-nums", edited && "bg-gold-50 ring-2 ring-gold-500")}
                                    />
                                  </div>
                                  <span className="min-w-0 flex-1 text-xs leading-tight text-cocoa-500">
                                    {menuPrice === undefined ? "" : differsFromMenu ? <>Menu {formatPrice(menuPrice)}</> : "Menu price"}
                                  </span>
                                  {differsFromMenu && (
                                    <button
                                      type="button"
                                      onClick={() => setTyped((current) => ({ ...current, [key]: String(menuPrice) }))}
                                      aria-label={`Use the menu price for ${product.name} ${variant.label}`}
                                      title="Use the menu price"
                                      className="grid size-9 shrink-0 place-items-center rounded-full text-cocoa-500 hover:bg-cream-200 hover:text-cocoa-900"
                                    >
                                      <RotateCcw className="size-4" aria-hidden="true" />
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </Card>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          {visible.length === 0 && <Card className="py-10 text-center text-sm text-cocoa-600">No product matches “{filter}”.</Card>}
          {/* Room for the save bar. */}
          <div className="h-20" aria-hidden="true" />
        </>
      )}
      {!editing && (
        <SaveBar
          changes={changed.size}
          saving={saving}
          onSave={() => void persist(draft, typed, "Saved. The website shows the changes within a minute.")}
          onDiscard={() => {
            if (saved) setDraft(saved.catalog);
            setTyped({});
            setError(null);
          }}
          label="Save changes"
        />
      )}
      {editing && (
        <ProductEditor
          target={editing}
          saving={saving}
          error={error}
          onSave={(result) => void saveFromEditor(result)}
          onDelete={editing.kind === "added" ? () => void deleteAdded(editing.product.slug) : undefined}
          onClose={closeEditor}
        />
      )}
    </Panel>
  );
}
