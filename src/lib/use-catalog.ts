"use client";
import { useCallback, useEffect, useState } from "react";
import { fetchStorefrontCatalogState, fetchStorefrontCategories, shouldUseBackend } from "@/lib/storefront-api";
import { searchStoreCatalog } from "@/lib/store-catalog";
import type { Product, CategoryDefinition } from "@/data/catalog";
export function useCatalog() {
  const [state, setState] = useState<{
    products: Product[];
    categories: CategoryDefinition[];
    loading: boolean;
    unavailable: boolean;
  }>({ products: [], categories: [], loading: true, unavailable: false });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    const request = shouldUseBackend() ? Promise.all([
      searchStoreCatalog(new URLSearchParams({ size: "24", sort: "featured" })), fetchStorefrontCategories(),
    ]).then(([page, categories]) => ({ products: page.items, categories, serviceUnavailable: false }))
      : fetchStorefrontCatalogState();
    request.then((result) => {
      if (active)
        setState({
          products: result.products,
          categories: result.categories.filter((category) => category.active),
          loading: false,
          unavailable: result.serviceUnavailable,
        });
    }).catch(() => { if (active) setState({ products: [], categories: [], loading: false, unavailable: true }); });
    return () => {
      active = false;
    };
  }, [version]);
  const retry = useCallback(() => {
    setState((state) => ({ ...state, loading: true }));
    setVersion((version) => version + 1);
  }, []);
  return { ...state, retry };
}
