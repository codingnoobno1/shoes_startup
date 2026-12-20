"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { CategoryDefinition, Product } from "@/data/catalog";
import { fetchStorefrontCategories } from "@/lib/storefront-api";
import {
  fetchStores,
  fetchStoreCategories,
  searchStoreCatalog,
  type CatalogPage,
  type PublicStore,
} from "@/lib/store-catalog";
import { ProductCard } from "@/components/product-card";
import {
  SearchIcon,
  ArrowIcon,
  CloseIcon,
  FilterIcon,
} from "@/components/icons";
import styles from "./catalog-browser.module.css";

const budgets = [
  { value: "", label: "All prices" },
  { value: "under3000", label: "Under ₹3,000" },
  { value: "3000-6000", label: "₹3,000 – ₹6,000" },
  { value: "over6000", label: "Above ₹6,000" },
];
const sorts = [
  { value: "featured", label: "Featured" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];
export function CatalogBrowser({
  storeSlug,
  storeName,
  description,
}: {
  storeSlug?: string;
  storeName?: string;
  description?: string;
}) {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = (params.get("q") ?? "").slice(0, 100).trim();
  const store = storeSlug ?? params.get("store") ?? "";
  const category = params.get("category") ?? "";
  const price = params.get("price") ?? "";
  const size = params.get("size") ?? "";
  const stock = params.get("stock") === "in";
  const sort = sorts.some((item) => item.value === params.get("sort"))
    ? params.get("sort")!
    : "featured";
  const page = Math.floor(
    Math.min(10000, Math.max(0, (Number(params.get("page")) || 1) - 1)),
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<{
    data: CatalogPage<Product> | null;
    stores: PublicStore[];
    categories: CategoryDefinition[];
    loading: boolean;
    error: boolean;
  }>({ data: null, stores: [], categories: [], loading: true, error: false });
  const request = new URLSearchParams({
    store,
    category,
    q: query,
    sort,
    page: String(page),
    size: "12",
    sizeOption: size,
  });
  if (stock) request.set("stock", "in");
  if (price === "under3000") request.set("maxPrice", "2999");
  if (price === "3000-6000") {
    request.set("minPrice", "3000");
    request.set("maxPrice", "6000");
  }
  if (price === "over6000") request.set("minPrice", "6001");
  const requestKey = request.toString();
  useEffect(() => {
    let active = true;
    Promise.all([
      searchStoreCatalog(new URLSearchParams(requestKey)),
      fetchStores(),
      store ? fetchStoreCategories(store) : fetchStorefrontCategories(),
    ])
      .then(([data, stores, categories]) => {
        if (active)
          setState({
            data,
            stores: stores.items,
            categories,
            loading: false,
            error: false,
          });
      })
      .catch(() => {
        if (active)
          setState({
            data: null,
            stores: [],
            categories: [],
            loading: false,
            error: true,
          });
      });
    return () => {
      active = false;
    };
  }, [requestKey, version, store]);
  function update(values: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    if (!("page" in values)) next.delete("page");
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setState((state) => ({ ...state, loading: true }));
    setVersion((v) => v + 1);
    window.history.pushState(
      null,
      "",
      pathname + (next.size ? "?" + next : ""),
    );
  }
  function clear() {
    setState((state) => ({ ...state, loading: true }));
    setVersion((v) => v + 1);
    window.history.pushState(null, "", pathname);
  }
  const chips = [
    ...(query ? [{ key: "q", label: query }] : []),
    ...(!storeSlug && store
      ? [
          {
            key: "store",
            label: state.stores.find((s) => s.slug === store)?.name ?? store,
          },
        ]
      : []),
    ...(category
      ? [
          {
            key: "category",
            label:
              state.categories.find((c) => c.slug === category)?.name ??
              category,
          },
        ]
      : []),
    ...(price
      ? [
          {
            key: "price",
            label: budgets.find((b) => b.value === price)?.label ?? price,
          },
        ]
      : []),
    ...(size ? [{ key: "size", label: "Size " + size }] : []),
    ...(stock ? [{ key: "stock", label: "In stock" }] : []),
  ];
  const { data, loading, error } = state;
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/stores">Stores</Link>
          <span>/</span>
          <span>{storeName ?? "Shop"}</span>
        </nav>
        <header className={styles.heading}>
          <p className={styles.kicker}>
            {storeName ? "THE STORE COLLECTION" : "STORES & PRODUCT TYPES"}
          </p>
          <h1>
            {storeName ??
              (query ? `Results for “${query}”` : "Find your next favourite.")}
          </h1>
          <p>
            {description ||
              "Shop by store, explore a product type, or combine both to find your fit."}
          </p>
        </header>
        <form
          className={styles.searchBox}
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            update({
              q: String(
                new FormData(event.currentTarget).get("q") ?? "",
              ).trim(),
            });
          }}
        >
          <SearchIcon />
          <label className="srOnly" htmlFor="catalog-search">
            Search products
          </label>
          <input
            id="catalog-search"
            name="q"
            key={query}
            defaultValue={query}
            maxLength={100}
            type="search"
            placeholder={
              storeName
                ? `Search ${storeName}…`
                : "Search shirts, jeans, shoes…"
            }
          />
          <button type="submit">
            Search <ArrowIcon width={17} />
          </button>
        </form>
        <div className={styles.mobileFilterBar}>
          <button
            className={styles.filterToggle}
            aria-expanded={filtersOpen}
            aria-controls="catalog-filters"
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            <FilterIcon width={17} />
            Filters ({chips.length})
          </button>
        </div>
        <div className={styles.layout}>
          <aside
            id="catalog-filters"
            className={styles.filters}
            data-open={filtersOpen}
          >
            <div className={styles.filterHeading}>
              <h2>Refine your selection</h2>
              {chips.length > 0 && <button onClick={clear}>Reset</button>}
            </div>
            {!storeSlug && (
              <div className={styles.size}>
                <label htmlFor="catalog-store">Store</label>
                <select
                  id="catalog-store"
                  value={store}
                  onChange={(event) => update({ store: event.target.value })}
                >
                  <option value="">All stores</option>
                  {store && !state.stores.some((s) => s.slug === store) && (
                    <option value={store}>{store}</option>
                  )}
                  {state.stores.map((s) => (
                    <option key={s.id} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <Link href="/stores">Browse the store directory →</Link>
              </div>
            )}
            <fieldset>
              <legend>Product type</legend>
              <label>
                <input
                  type="radio"
                  name="category"
                  checked={!category}
                  onChange={() => update({ category: null })}
                />
                <span>All types</span>
              </label>
              {state.categories.map((c) => (
                <label key={c.slug}>
                  <input
                    type="radio"
                    name="category"
                    checked={category === c.slug}
                    onChange={() => update({ category: c.slug })}
                  />
                  <span>{c.name}</span>
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Price</legend>
              {budgets.map((b) => (
                <label key={b.value}>
                  <input
                    type="radio"
                    name="price"
                    checked={price === b.value}
                    onChange={() => update({ price: b.value })}
                  />
                  <span>{b.label}</span>
                </label>
              ))}
            </fieldset>
            <div className={styles.size}>
              <label htmlFor="catalog-size">Size</label>
              <input
                id="catalog-size"
                key={size}
                defaultValue={size}
                maxLength={30}
                placeholder="e.g. M, 32 or 9"
                onBlur={(event) => {
                  if (event.target.value !== size)
                    update({ size: event.target.value.trim() });
                }}
              />
            </div>
            <label className={styles.stock}>
              <input
                type="checkbox"
                checked={stock}
                onChange={(event) =>
                  update({ stock: event.target.checked ? "in" : null })
                }
              />
              In stock only
            </label>
            <div className={styles.assistance}>
              <strong>Shopping from one store</strong>
              <p>
                Your bag stays with one store so its stock, delivery and order
                updates stay together.
              </p>
              <Link href="/contact">
                Need a hand? <ArrowIcon width={15} />
              </Link>
            </div>
          </aside>
          <section
            className={styles.results}
            aria-label="Product results"
            aria-busy={loading}
          >
            <div className={styles.controls}>
              <p role="status">
                {loading
                  ? "Loading products…"
                  : error
                    ? "Collection unavailable"
                    : `${data?.total ?? 0} products`}
              </p>
              <label>
                <span className="srOnly">Sort products</span>
                <select
                  value={sort}
                  onChange={(event) => update({ sort: event.target.value })}
                >
                  {sorts.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {chips.length > 0 && (
              <div className={styles.chips} aria-label="Active filters">
                {chips.map((chip) => (
                  <button
                    key={chip.key}
                    aria-label={`Remove ${chip.label}`}
                    onClick={() => update({ [chip.key]: null })}
                  >
                    {chip.label}
                    <CloseIcon width={12} height={12} />
                  </button>
                ))}
                <button className={styles.clear} onClick={clear}>
                  Clear all
                </button>
              </div>
            )}
            {loading ? (
              <div className={styles.grid} aria-label="Loading products">
                {Array.from({ length: 6 }, (_, i) => (
                  <div className={styles.skeleton} key={i} />
                ))}
              </div>
            ) : error ? (
              <div className={styles.empty} role="alert">
                <h2>The collection is taking a moment.</h2>
                <p>We couldn’t load the current products. Please try again.</p>
                <button
                  onClick={() => {
                    setState((s) => ({ ...s, loading: true }));
                    setVersion((v) => v + 1);
                  }}
                >
                  Try again
                </button>
              </div>
            ) : data?.items.length ? (
              <div className={styles.grid}>
                {data.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <SearchIcon width={30} height={30} />
                <h2>No products match these filters.</h2>
                <p>Try another product type, store or search term.</p>
                <button onClick={clear}>Clear filters</button>
              </div>
            )}
            {data && data.pages > 1 && (
              <nav className={styles.pagination} aria-label="Product pages">
                <button
                  disabled={data.page === 0}
                  onClick={() => update({ page: String(data.page) })}
                >
                  Previous
                </button>
                <span>
                  Page {data.page + 1} of {data.pages}
                </span>
                <button
                  disabled={data.page + 1 >= data.pages}
                  onClick={() => update({ page: String(data.page + 2) })}
                >
                  Next
                </button>
              </nav>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
