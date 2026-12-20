"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  fetchStores,
  type CatalogPage,
  type PublicStore,
} from "@/lib/store-catalog";
import styles from "./store-directory.module.css";
export function StoreDirectory() {
  const params = useSearchParams();
  const q = (params.get("q") ?? "").slice(0, 100);
  const page = Math.floor(
    Math.min(10000, Math.max(0, Number(params.get("page")) || 0)),
  );
  const [state, setState] = useState<{
    data?: CatalogPage<PublicStore>;
    error?: boolean;
  }>({});
  useEffect(() => {
    let active = true;
    fetchStores(q, page)
      .then((data) => {
        if (active) setState({ data });
      })
      .catch(() => {
        if (active) setState({ error: true });
      });
    return () => {
      active = false;
    };
  }, [q, page]);
  return (
    <main className={styles.page}>
      <nav>
        <Link href="/">Home</Link> / Stores
      </nav>
      <p className={styles.kicker}>THE LUCA BRASI NETWORK</p>
      <h1>Find your store.</h1>
      <p>
        Explore approved stores and discover their collections, one product type
        at a time.
      </p>
      <form action="/stores" role="search" className={styles.search}>
        <label className="srOnly" htmlFor="store-query">
          Search stores
        </label>
        <input
          id="store-query"
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search by store name…"
          maxLength={100}
        />
        <button type="submit">Find stores</button>
      </form>
      {state.error ? (
        <p role="alert">
          Stores couldn’t be loaded. Please refresh to try again.
        </p>
      ) : !state.data ? (
        <p role="status">Loading stores…</p>
      ) : (
        <>
          <p role="status">{state.data.total} stores</p>
          <div className={styles.grid}>
            {state.data.items.map((store) => (
              <Link
                href={`/stores/${store.slug}`}
                key={store.id}
                className={styles.card}
              >
                <span className={styles.monogram}>
                  {store.name.slice(0, 1)}
                </span>
                <h2>{store.name}</h2>
                <p>
                  {store.description ||
                    "Explore this store’s approved collection."}
                </p>
                <span>Visit store →</span>
              </Link>
            ))}
          </div>
          {!state.data.items.length && (
            <p>No stores match that name. Try another search.</p>
          )}
          {state.data.pages > 1 && (
            <nav className={styles.paging} aria-label="Store pages">
              {page > 0 && (
                <Link
                  href={`/stores?${new URLSearchParams({ q, page: String(page - 1) })}`}
                >
                  ← Previous
                </Link>
              )}
              <span>
                Page {page + 1} of {state.data.pages}
              </span>
              {page + 1 < state.data.pages && (
                <Link
                  href={`/stores?${new URLSearchParams({ q, page: String(page + 1) })}`}
                >
                  Next →
                </Link>
              )}
            </nav>
          )}
        </>
      )}
      <Link href="/shop">Browse all products →</Link>
    </main>
  );
}
