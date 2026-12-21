"use client";

import type { ComponentProps } from "react";
import { useLiveProduct } from "@/lib/live-config";
import { ProductMedia } from "./product-media";

/** ProductMedia that switches to the photo uploaded on the admin page, if any. */
export function LiveProductMedia({ product, ...props }: ComponentProps<typeof ProductMedia>) {
  return <ProductMedia product={useLiveProduct(product)} {...props} />;
}
