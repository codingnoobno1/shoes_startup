"use client";
import { useCallback, useEffect, useState } from "react";
import { fetchStorefrontCatalogState } from "@/lib/storefront-api";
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
    fetchStorefrontCatalogState().then((result) => {
      if (active)
        setState({
          products: result.products,
          categories: result.categories.filter((category) => category.active),
          loading: false,
          unavailable: result.serviceUnavailable,
        });
    });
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
