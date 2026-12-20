"use client";
import { useEffect, useState } from "react";
import { fetchStores, type PublicStore } from "@/lib/store-catalog";
export function StoreSelect() {
  const [stores, setStores] = useState<PublicStore[]>([]);
  useEffect(() => {
    let active = true;
    fetchStores()
      .then((data) => {
        if (active) setStores(data.items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return (
    <>
      <label className="srOnly" htmlFor="home-store">
        Store
      </label>
      <select id="home-store" name="store">
        <option value="">All stores</option>
        {stores.map((store) => (
          <option key={store.id} value={store.slug}>
            {store.name}
          </option>
        ))}
      </select>
    </>
  );
}
