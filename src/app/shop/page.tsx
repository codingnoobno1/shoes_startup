import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog-browser";
export const metadata: Metadata = {
  title: "Shop the collection",
  description:
    "Explore Luca Brasi footwear and menswear. Search by product, browse collections, and find your size.",
};
export default function ShopPage() {
  return (
    <Suspense
      fallback={<div className="pageLoading">Preparing the collection…</div>}
    >
      <CatalogBrowser />
    </Suspense>
  );
}
