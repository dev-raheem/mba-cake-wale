import type { Metadata } from "next";
import { AddedProductPage } from "@/components/product/added-product-page";

/**
 * The page for products added on the admin page. They aren't part of the
 * build, so the order server answers /products/<their-slug> with this page,
 * and it shows the product in the browser (see worker/index.ts). It lives
 * under /products/ so the header marks "Products" the same way on the
 * server and in the browser.
 */
export const metadata: Metadata = {
  title: "Product",
  // The address is the product's own, not this page's.
  alternates: {},
};

export default function Page() {
  return <AddedProductPage />;
}
