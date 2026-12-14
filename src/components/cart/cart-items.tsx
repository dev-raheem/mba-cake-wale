"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { MAX_QUANTITY, removeFromCart, setQuantity, type ResolvedCartLine } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { ProductMedia } from "@/components/product/product-media";

export function CartItems({ items }: { items: ResolvedCartLine[] }) {
  return (
    <ul className="divide-y divide-gold-200/60">
      {items.map((item) => (
        <li key={item.key} className="flex gap-4 py-5 first:pt-0 last:pb-0 sm:gap-5">
          <Link
            href={`/products/${item.product.slug}`}
            className="relative block aspect-square w-24 shrink-0 overflow-hidden rounded-2xl ring-1 ring-gold-200/70 sm:w-28"
            tabIndex={-1}
            aria-hidden="true"
          >
            <ProductMedia product={item.product} decorative sizes="112px" className="scale-[1.3]" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display text-lg leading-snug font-medium">
                  <Link href={`/products/${item.product.slug}`} className="hover:text-gold-700">
                    {item.product.name}
                  </Link>
                </h3>
                <p className="mt-0.5 text-sm text-cocoa-500">
                  {item.variant.label} · {formatPrice(item.variant.price)} each
                </p>
                {item.message && (
                  <p className="mt-1 truncate text-sm text-cocoa-700">
                    Message: <span className="font-semibold">“{item.message}”</span>
                  </p>
                )}
              </div>
              <p className="shrink-0 font-bold text-cocoa-900">{formatPrice(item.lineTotal)}</p>
            </div>
            <div className="mt-auto flex items-center justify-between pt-3">
              <div className="inline-flex items-center rounded-full bg-white ring-1 ring-gold-200" role="group" aria-label={`Quantity of ${item.product.name}`}>
                <button
                  type="button"
                  onClick={() => setQuantity(item.key, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  className="grid size-9 place-items-center rounded-full text-cocoa-800 hover:bg-cream-100 disabled:opacity-40"
                  aria-label={`Decrease quantity of ${item.product.name}`}
                >
                  <Minus className="size-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-bold tabular-nums" aria-live="polite">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(item.key, item.quantity + 1)}
                  disabled={item.quantity >= MAX_QUANTITY}
                  className="grid size-9 place-items-center rounded-full text-cocoa-800 hover:bg-cream-100 disabled:opacity-40"
                  aria-label={`Increase quantity of ${item.product.name}`}
                >
                  <Plus className="size-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => removeFromCart(item.key)}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-cocoa-500 transition hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="size-4" aria-hidden="true" /> Remove
                <span className="sr-only"> {item.product.name}</span>
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
