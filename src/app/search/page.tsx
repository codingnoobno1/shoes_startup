import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogBrowser } from "@/components/catalog-browser";
export const metadata: Metadata = {
  title: "Search the collection",
  robots: { index: false, follow: true },
};
export default function SearchPage() {
  return (
    <Suspense
      fallback={<div className="pageLoading">Searching the collection…</div>}
    >
      <CatalogBrowser />
    </Suspense>
  );
}
