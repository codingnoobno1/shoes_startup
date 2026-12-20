import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CatalogBrowser } from "@/components/catalog-browser";
import { fetchPublicStore } from "@/lib/store-catalog";
export const dynamic = "force-dynamic";
export default async function StorePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = await fetchPublicStore(slug);
  if (!store) notFound();
  return (
    <Suspense fallback={<div className="pageLoading">Loading this store…</div>}>
      <CatalogBrowser
        storeSlug={store.slug}
        storeName={store.name}
        description={store.description}
      />
    </Suspense>
  );
}
