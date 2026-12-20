import type { Metadata } from "next";
import { Suspense } from "react";
import { StoreDirectory } from "@/components/store-directory";
export const metadata: Metadata = {
  title: "Browse stores",
  description:
    "Find a Luca Brasi partner store and explore its approved collection.",
};
export default function StoresPage() {
  return (
    <Suspense fallback={<div className="pageLoading">Loading stores…</div>}>
      <StoreDirectory />
    </Suspense>
  );
}
