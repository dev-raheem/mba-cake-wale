"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import type { Product } from "@/data/catalog-types";
import { addToCart, MAX_MESSAGE_LENGTH, MAX_QUANTITY } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { useLivePrices } from "@/lib/live-config";
import { unitPrice } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";

export function AddToCart({ product }: { product: Product }) {
  const router = useRouter();
  const id = useId();
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [added, setAdded] = useState(false);

  const prices = useLivePrices();
  const priceOf = (item: (typeof product.variants)[number]) => unitPrice(prices, product.slug, item);
  const variant = product.variants.find((item) => item.id === variantId) ?? product.variants[0];
  const total = priceOf(variant) * quantity;
  const isWeight = product.variants.some((item) => /kg|g$/.test(item.label));

  function add() {
    addToCart({
      slug: product.slug,
      variantId: variant.id,
      quantity,
      message: product.allowsMessage ? message : undefined,
    });
  }

  return (
    <div className="space-y-7">
      {product.variants.length > 1 ? (
        <fieldset>
          <legend className="text-sm font-bold text-cocoa-900">{isWeight ? "Choose weight" : "Choose size"}</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {product.variants.map((item) => {
              const selected = item.id === variant.id;
              return (
                <label
                  key={item.id}
                  className={cn(
                    "relative flex min-w-28 cursor-pointer flex-col rounded-2xl px-5 py-3 ring-1 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-600",
                    selected ? "bg-cocoa-900 text-cream-50 ring-cocoa-900" : "bg-white text-cocoa-800 ring-gold-200 hover:ring-gold-400",
                  )}
                >
                  <input
                    type="radio"
                    name={`${id}-variant`}
                    value={item.id}
                    checked={selected}
                    onChange={() => {
                      setVariantId(item.id);
                      setAdded(false);
                    }}
                    className="sr-only"
                  />
                  <span className="text-base font-bold">{item.label}</span>
                  <span className={cn("text-sm", selected ? "text-gold-300" : "text-cocoa-500")}>{formatPrice(priceOf(item))}</span>
                  {selected && <Check className="absolute top-2.5 right-2.5 size-4 text-gold-300" aria-hidden="true" />}
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : (
        <p className="text-sm text-cocoa-600">
          Size: <span className="font-bold text-cocoa-900">{variant.label}</span>
        </p>
      )}

      <div>
        <p id={`${id}-qty-label`} className="text-sm font-bold text-cocoa-900">
          Quantity
        </p>
        <div className="mt-3 inline-flex items-center rounded-full bg-white ring-1 ring-gold-200" role="group" aria-labelledby={`${id}-qty-label`}>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-cocoa-800 transition hover:bg-cream-100 disabled:opacity-40"
            onClick={() => {
              setQuantity((q) => Math.max(1, q - 1));
              setAdded(false);
            }}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            <Minus className="size-4" />
          </button>
          <output className="w-10 text-center text-base font-bold tabular-nums" aria-live="polite">
            {quantity}
          </output>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-cocoa-800 transition hover:bg-cream-100 disabled:opacity-40"
            onClick={() => {
              setQuantity((q) => Math.min(MAX_QUANTITY, q + 1));
              setAdded(false);
            }}
            disabled={quantity >= MAX_QUANTITY}
            aria-label="Increase quantity"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      {product.allowsMessage && (
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor={`${id}-message`} className="text-sm font-bold text-cocoa-900">
              Message on cake <span className="font-normal text-cocoa-500">(optional)</span>
            </label>
            <span className="text-xs text-cocoa-500 tabular-nums" aria-hidden="true">
              {message.length}/{MAX_MESSAGE_LENGTH}
            </span>
          </div>
          <input
            id={`${id}-message`}
            type="text"
            value={message}
            maxLength={MAX_MESSAGE_LENGTH}
            onChange={(event) => {
              setMessage(event.target.value);
              setAdded(false);
            }}
            placeholder="e.g. Happy Birthday Aarav"
            className="mt-3 h-12 w-full rounded-2xl border-0 bg-white px-4 text-cocoa-900 ring-1 ring-gold-200 placeholder:text-cocoa-400 focus:ring-2 focus:ring-gold-500 focus:outline-none"
          />
        </div>
      )}

      <div className="rounded-3xl bg-cream-100 p-5 ring-1 ring-gold-200/60 sm:p-6">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold text-cocoa-600">Total</span>
          <span className="font-display text-3xl text-cocoa-950">{formatPrice(total)}</span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Button
            size="lg"
            variant="outline"
            onClick={() => {
              add();
              setAdded(true);
            }}
          >
            <ShoppingBag className="size-4" aria-hidden="true" /> Add to Cart
          </Button>
          <Button
            size="lg"
            onClick={() => {
              add();
              router.push("/cart");
            }}
          >
            Order Now
          </Button>
        </div>
        <div aria-live="polite" className="min-h-0">
          {added && (
            <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 text-sm font-semibold text-[#1f7a43]">
              <Check className="size-4" aria-hidden="true" /> Added to your cart.
              <Link href="/cart" className="text-cocoa-900 underline decoration-gold-500 underline-offset-4">
                View cart
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
