"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ExternalLink, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import type { CategoryId, Product } from "@/data/catalog-types";
import { categories, collections } from "@/data/products";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  MAX_VARIANTS,
  MAX_VARIANT_LABEL_LENGTH,
  type AddedProduct,
  type ProductEdit,
} from "@/lib/catalog";
import { MAX_PRICE, MIN_PRICE, SMALL_CAKES_LABEL, isSmallCake } from "@/lib/pricing";
import { cn } from "@/components/ui/cn";
import { ProductArt } from "@/components/product/product-art";
import { AdminError, preparePhoto, uploadPhoto } from "./admin-api";
import { adminInput, ErrorNote, Toggle } from "./admin-ui";

export interface SizeRow {
  id: string;
  label: string;
  price: string;
}

/** What the editor hands back: a change to a menu product, or a whole new/added product. */
export type EditorResult =
  | { kind: "menu"; slug: string; edit: ProductEdit; prices: Record<string, string> }
  | { kind: "added"; product: Omit<AddedProduct, "slug"> & { slug?: string } };

export type EditorTarget =
  | { kind: "menu"; base: Product; edit: ProductEdit | undefined; prices: SizeRow[] }
  | { kind: "added"; product: AddedProduct }
  | { kind: "new" };

const SIZE_SUGGESTIONS = ["½ kg", "1 kg", "1.5 kg", "2 kg", "3 kg", "1 piece", "250 g", "500 g", "Box of 6", "Box of 12", "Pack of 4"];

const newSizeId = () => `s${Array.from(crypto.getRandomValues(new Uint8Array(4)), (byte) => (byte % 36).toString(36)).join("")}`;

const defaultSizes = (category: CategoryId): SizeRow[] =>
  isSmallCake(category)
    ? [{ id: newSizeId(), label: "1 piece", price: "" }]
    : ["cookies", "namkeen", "premium-cookies"].includes(category)
      ? [{ id: newSizeId(), label: "250 g", price: "" }, { id: newSizeId(), label: "500 g", price: "" }]
      : [{ id: newSizeId(), label: "½ kg", price: "" }, { id: newSizeId(), label: "1 kg", price: "" }];

const validPrice = (value: string) => {
  const price = Number(value);
  return value.trim() !== "" && Number.isInteger(price) && price >= MIN_PRICE && price <= MAX_PRICE;
};

export function ProductEditor({
  target,
  saving,
  error,
  onSave,
  onDelete,
  onClose,
}: {
  target: EditorTarget;
  saving: boolean;
  error: string | null;
  onSave: (result: EditorResult) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const id = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const isMenu = target.kind === "menu";

  const [name, setName] = useState(() =>
    target.kind === "menu" ? (target.edit?.name ?? target.base.name) : target.kind === "added" ? target.product.name : "",
  );
  const [description, setDescription] = useState(() =>
    target.kind === "menu"
      ? (target.edit?.description ?? target.base.details)
      : target.kind === "added"
        ? target.product.description
        : "",
  );
  const [category, setCategory] = useState<CategoryId>(() =>
    target.kind === "menu" ? target.base.category : target.kind === "added" ? target.product.category : "birthday",
  );
  const [image, setImage] = useState<string | undefined>(() =>
    target.kind === "menu" ? target.edit?.image : target.kind === "added" ? target.product.image : undefined,
  );
  const [visible, setVisible] = useState(() =>
    target.kind === "menu" ? !target.edit?.hidden : target.kind === "added" ? !target.product.hidden : true,
  );
  const [sizes, setSizes] = useState<SizeRow[]>(() =>
    target.kind === "menu"
      ? target.prices
      : target.kind === "added"
        ? target.product.variants.map((variant) => ({ id: variant.id, label: variant.label, price: String(variant.price) }))
        : defaultSizes("birthday"),
  );
  const [sizesTouched, setSizesTouched] = useState(target.kind !== "new");
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // Escape closes; the page behind doesn't scroll while the editor is open.
  useEffect(() => {
    dialogRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const menuImage = target.kind === "menu" ? target.base.image : undefined;
  const shownImage = image ?? menuImage;
  const art = categories.find((item) => item.id === category)?.art;
  const slug = target.kind === "menu" ? target.base.slug : target.kind === "added" ? target.product.slug : null;

  async function choosePhoto(file: File | undefined) {
    if (!file) return;
    setProblem(null);
    setUploading(true);
    try {
      setImage(await uploadPhoto(await preparePhoto(file)));
    } catch (caught) {
      setProblem(caught instanceof AdminError ? caught.message : "Couldn't upload the photo. Please try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function save() {
    setProblem(null);
    const cleanName = name.replace(/\s+/g, " ").trim();
    if (cleanName.length < 2) return setProblem("Please enter the product name.");
    if (sizes.length === 0) return setProblem("Add at least one size with its price.");
    for (const size of sizes) {
      if (!size.label.trim()) return setProblem('Every size needs a name, like "½ kg" or "1 piece".');
      if (!validPrice(size.price)) {
        return setProblem(`${size.label.trim()}: enter a whole rupee price from ${MIN_PRICE} to ${MAX_PRICE.toLocaleString("en-IN")}.`);
      }
    }
    const cleanDescription = description.replace(/\s+/g, " ").trim();
    if (target.kind === "menu") {
      const edit: ProductEdit = {
        ...(cleanName !== target.base.name ? { name: cleanName } : {}),
        ...(cleanDescription && cleanDescription !== target.base.details && cleanDescription !== target.base.description
          ? { description: cleanDescription }
          : {}),
        ...(image ? { image } : {}),
        ...(visible ? {} : { hidden: true }),
      };
      onSave({ kind: "menu", slug: target.base.slug, edit, prices: Object.fromEntries(sizes.map((size) => [size.id, size.price.trim()])) });
    } else {
      onSave({
        kind: "added",
        product: {
          ...(target.kind === "added" ? { slug: target.product.slug } : {}),
          name: cleanName,
          description: cleanDescription,
          category,
          variants: sizes.map((size) => ({ id: size.id, label: size.label.replace(/\s+/g, " ").trim(), price: Number(size.price) })),
          ...(image ? { image } : {}),
          ...(visible ? {} : { hidden: true }),
        },
      });
    }
  }

  const title = target.kind === "new" ? "Add a new product" : "Edit product";
  const shownError = problem ?? error;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-cocoa-950/50 backdrop-blur-sm sm:items-center sm:p-6">
      <div
        ref={dialogRef}
        data-product-editor=""
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        tabIndex={-1}
        className="flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] bg-cream-50 shadow-lift outline-none sm:rounded-[1.75rem]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-gold-200/70 px-5 py-4 sm:px-6">
          <h3 id={`${id}-title`} className="text-xl font-medium">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 place-items-center rounded-full text-cocoa-600 hover:bg-cream-200 hover:text-cocoa-900"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-x-hidden overflow-y-auto px-5 py-5 sm:px-6">
          {/* Photo */}
          <div>
            <p className="text-sm font-bold text-cocoa-900">Photo</p>
            <div className="mt-2 flex items-center gap-4">
              <div className="relative aspect-[4/3] w-36 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-gold-200">
                {shownImage ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a just-uploaded photo, shown as-is
                  <img src={shownImage} alt="" className="h-full w-full object-cover" />
                ) : art ? (
                  <ProductArt spec={art} seed={`editor-${slug ?? "new"}`} className="h-full w-full" />
                ) : null}
                {uploading && (
                  <span className="absolute inset-0 grid place-items-center bg-white/70">
                    <Loader2 className="size-6 animate-spin text-cocoa-700" aria-label="Uploading" />
                  </span>
                )}
              </div>
              <div className="space-y-2">
                <input
                  ref={fileRef}
                  id={`${id}-photo`}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => void choosePhoto(event.target.files?.[0])}
                />
                <label
                  htmlFor={`${id}-photo`}
                  className={cn(
                    "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-cocoa-900 px-4 text-sm font-bold text-cream-50 hover:bg-cocoa-800",
                    uploading && "pointer-events-none opacity-60",
                  )}
                >
                  <ImagePlus className="size-4" aria-hidden="true" /> {image ? "Change photo" : "Upload photo"}
                </label>
                {image && (
                  <button
                    type="button"
                    onClick={() => setImage(undefined)}
                    className="block text-xs font-semibold text-cocoa-600 underline underline-offset-4 hover:text-cocoa-900"
                  >
                    Remove photo
                  </button>
                )}
                <p className="text-xs leading-snug text-cocoa-500">
                  {image ? "Your photo." : menuImage ? "Menu photo." : "No photo yet: a drawing is shown."} A clear, bright photo
                  sells best.
                </p>
              </div>
            </div>
          </div>

          {/* Name */}
          <div>
            <label htmlFor={`${id}-name`} className="text-sm font-bold text-cocoa-900">
              Product name
            </label>
            <input
              id={`${id}-name`}
              type="text"
              value={name}
              maxLength={MAX_NAME_LENGTH}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Red Velvet Cake"
              className={`${adminInput} mt-1.5 h-12`}
            />
            {target.kind === "menu" && name.trim() !== target.base.name && (
              <p className="mt-1 text-xs text-cocoa-500">Menu name: {target.base.name}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label htmlFor={`${id}-category`} className="text-sm font-bold text-cocoa-900">
              Category
            </label>
            {isMenu ? (
              <p className="mt-1.5 text-sm text-cocoa-700">{categories.find((item) => item.id === category)?.name}</p>
            ) : (
              <select
                id={`${id}-category`}
                value={category}
                onChange={(event) => {
                  const next = event.target.value as CategoryId;
                  setCategory(next);
                  if (!sizesTouched) setSizes(defaultSizes(next));
                }}
                className={`${adminInput} mt-1.5 h-12`}
              >
                {collections.map((collection) => (
                  <optgroup key={collection.id} label={collection.name}>
                    {categories
                      .filter((item) => item.collection === collection.id)
                      .map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            )}
            {isSmallCake(category) && (
              <p className="mt-1.5 text-xs text-orange-800">
                {SMALL_CAKES_LABEL}: no promo codes and no free delivery, automatically.
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor={`${id}-description`} className="text-sm font-bold text-cocoa-900">
              Description <span className="font-normal text-cocoa-500">(optional)</span>
            </label>
            <textarea
              id={`${id}-description`}
              rows={3}
              value={description}
              maxLength={MAX_DESCRIPTION_LENGTH}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What makes it special: flavour, layers, toppings…"
              className={`${adminInput} mt-1.5 py-3`}
            />
          </div>

          {/* Sizes & prices */}
          <fieldset>
            <legend className="text-sm font-bold text-cocoa-900">{isMenu ? "Prices" : "Sizes & prices"}</legend>
            <datalist id={`${id}-sizes`}>
              {SIZE_SUGGESTIONS.map((label) => (
                <option key={label} value={label} />
              ))}
            </datalist>
            <div className="mt-2 space-y-2">
              {sizes.map((size, index) => (
                <div key={size.id} className="flex items-center gap-2">
                  {isMenu ? (
                    <span className="min-w-0 flex-1 text-sm font-semibold text-cocoa-800">{size.label}</span>
                  ) : (
                    <input
                      type="text"
                      list={`${id}-sizes`}
                      aria-label={`Size ${index + 1}`}
                      value={size.label}
                      maxLength={MAX_VARIANT_LABEL_LENGTH}
                      onChange={(event) => {
                        setSizesTouched(true);
                        setSizes((rows) => rows.map((row) => (row.id === size.id ? { ...row, label: event.target.value } : row)));
                      }}
                      placeholder="Size"
                      className={cn(adminInput, "h-11 min-w-0 flex-1")}
                    />
                  )}
                  <div className="relative w-32 shrink-0">
                    <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-cocoa-500">₹</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={MIN_PRICE}
                      max={MAX_PRICE}
                      step={1}
                      aria-label={`Price for ${size.label || `size ${index + 1}`}`}
                      value={size.price}
                      onChange={(event) => {
                        setSizesTouched(true);
                        setSizes((rows) => rows.map((row) => (row.id === size.id ? { ...row, price: event.target.value } : row)));
                      }}
                      className={`${adminInput} h-11 pl-7 font-semibold tabular-nums`}
                    />
                  </div>
                  {!isMenu && sizes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSizes((rows) => rows.filter((row) => row.id !== size.id))}
                      aria-label={`Remove size ${size.label || index + 1}`}
                      className="grid size-10 shrink-0 place-items-center rounded-full text-cocoa-500 hover:bg-cream-200 hover:text-red-700"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {!isMenu && sizes.length < MAX_VARIANTS && (
              <button
                type="button"
                onClick={() => {
                  setSizesTouched(true);
                  setSizes((rows) => [...rows, { id: newSizeId(), label: "", price: "" }]);
                }}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-700 underline decoration-gold-400 underline-offset-4 hover:text-cocoa-900"
              >
                <Plus className="size-4" aria-hidden="true" /> Add a size
              </button>
            )}
          </fieldset>

          <div className="rounded-2xl bg-white px-3 py-1 ring-1 ring-gold-200/70">
            <Toggle
              checked={visible}
              onChange={setVisible}
              label="Show on website"
              hint={visible ? "Customers can see and order it." : "Hidden: customers can't see or order it."}
            />
          </div>

          {slug && target.kind !== "new" && (
            <a
              href={`/products/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cocoa-700 underline decoration-gold-400 underline-offset-4 hover:text-cocoa-950"
            >
              <ExternalLink className="size-4" aria-hidden="true" /> Open its page on the website
            </a>
          )}

          {shownError && <ErrorNote message={shownError} />}
        </div>

        <div className="flex items-center gap-2 border-t border-gold-200/70 bg-cream-50 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              disabled={saving}
              className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="size-4" aria-hidden="true" /> Delete
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-11 rounded-full px-4 text-sm font-semibold text-cocoa-600 hover:text-cocoa-900 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving || uploading}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-cocoa-900 px-6 text-sm font-bold text-cream-50 shadow-soft hover:bg-cocoa-800 disabled:opacity-60"
            >
              {saving && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {target.kind === "new" ? "Add product" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
