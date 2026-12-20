import type { Product, ProductReview, CategoryDefinition } from "@/data/catalog";
import { getApiOrigin, mapProduct } from "@/lib/storefront-api";
export type PublicStore = {
  id: number;
  slug: string;
  name: string;
  description: string;
};
export async function fetchStoreCategories(slug: string): Promise<CategoryDefinition[]> {
  const response = await fetch(`${getApiOrigin()}/api/v1/stores/${encodeURIComponent(slug)}/categories`, { cache: "no-store" });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error("Store product types could not be loaded.");
  return response.json();
}
export type CatalogPage<T> = {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
};
type Listing = {
  id: number;
  store: PublicStore;
  product: Parameters<typeof mapProduct>[0];
};
export class ListingNotFoundError extends Error {}
function listingProduct(listing: Listing): Product {
  return {
    ...mapProduct(listing.product),
    id: `${listing.product.skuCode ?? listing.product.id}@${listing.id}`,
    listingId: listing.id,
    storeId: listing.store.id,
    storeSlug: listing.store.slug,
    storeName: listing.store.name,
  };
}
export async function fetchStores(
  q = "",
  page = 0,
): Promise<CatalogPage<PublicStore>> {
  const response = await fetch(
    `${getApiOrigin()}/api/v1/stores?${new URLSearchParams({ q, page: String(page), size: "24" })}`,
    { cache: "no-store" },
  );
  if (!response.ok) throw new Error("Stores could not be loaded.");
  return response.json();
}
export async function fetchPublicStore(
  slug: string,
): Promise<PublicStore | null> {
  const response = await fetch(
    `${getApiOrigin()}/api/v1/stores/${encodeURIComponent(slug)}`,
    { cache: "no-store" },
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Store could not be loaded.");
  return response.json();
}
export async function fetchListingProduct(id: number): Promise<Product> {
  return (await fetchListingDetail(id)).product;
}
export async function fetchListingDetail(
  id: number,
): Promise<{ product: Product; reviews: ProductReview[]; related: Product[] }> {
  const response = await fetch(
    `${getApiOrigin()}/api/v1/catalog/listings/${id}`,
    { cache: "no-store" },
  );
  if (response.status === 404) throw new ListingNotFoundError("This listing is no longer available.");
  if (!response.ok) throw new Error("This store listing is unavailable.");
  const detail = (await response.json()) as Listing & {
    reviews: ProductReview[];
    related: Listing[];
  };
  return {
    product: listingProduct(detail),
    reviews: detail.reviews ?? [],
    related: (detail.related ?? []).map(listingProduct),
  };
}
export async function searchStoreCatalog(
  params: URLSearchParams,
): Promise<CatalogPage<Product>> {
  const response = await fetch(
    `${getApiOrigin()}/api/v1/catalog/listings?${params.toString()}`,
    { cache: "no-store" },
  );
  if (!response.ok) throw new Error("The collection could not be loaded.");
  const data = (await response.json()) as CatalogPage<Listing>;
  return { ...data, items: data.items.map(listingProduct) };
}
