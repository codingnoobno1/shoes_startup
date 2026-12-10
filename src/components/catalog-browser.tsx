"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import {
  SearchIcon,
  CloseIcon,
  FilterIcon,
  ArrowIcon,
} from "@/components/icons";
import { useCatalog } from "@/lib/use-catalog";
import { discountPercent } from "@/lib/money";
import styles from "./catalog-browser.module.css";

const budgets = [
  { value: "", label: "All prices" },
  { value: "under3000", label: "Under ₹3,000" },
  { value: "3000-6000", label: "₹3,000 – ₹6,000" },
  { value: "over6000", label: "Above ₹6,000" },
];
const sortModes = [
  { value: "featured", label: "Featured" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "discount_desc", label: "Biggest saving" },
];
export function CatalogBrowser() {
  const { products, categories, loading, unavailable, retry } = useCatalog();
  const pathname = usePathname(),
    params = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const query = (params.get("q") ?? "").slice(0, 100).trim();
  const category = params.get("category") ?? "";
  const price = budgets.some((item) => item.value === params.get("price"))
    ? (params.get("price") ?? "")
    : "";
  const size = params.get("size") ?? "";
  const inStock = params.get("stock") === "in";
  const sort = sortModes.some((item) => item.value === params.get("sort"))
    ? (params.get("sort") ?? "featured")
    : "featured";
  const sizes = useMemo(
    () =>
      Array.from(new Set(products.flatMap((product) => product.sizes))).sort(
        new Intl.Collator("en", { numeric: true }).compare,
      ),
    [products],
  );
  function update(values: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    next.delete("page");
    for (const [key, value] of Object.entries(values))
      if (value) next.set(key, value);
      else next.delete(key);
    window.history.pushState(
      null,
      "",
      pathname + (next.size ? "?" + next.toString() : ""),
    );
  }
  function clear() {
    window.history.pushState(null, "", pathname);
  }
  const filtered = useMemo(() => {
    const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const selected = products.filter((product) => {
      const haystack = [
        product.name,
        product.category,
        product.description,
        product.material,
        product.id,
        product.colours.map((colour) => colour.name).join(" "),
        "sizes " + product.sizes.join(" "),
      ]
        .join(" ")
        .toLocaleLowerCase();
      return (
        (!category ||
          product.categorySlug === category ||
          product.category.toLocaleLowerCase() ===
            category.toLocaleLowerCase()) &&
        terms.every((term) => haystack.includes(term)) &&
        (!size || product.sizes.includes(size)) &&
        (!inStock || product.stockQuantity !== 0) &&
        (price !== "under3000" || product.price < 3000) &&
        (price !== "3000-6000" ||
          (product.price >= 3000 && product.price <= 6000)) &&
        (price !== "over6000" || product.price > 6000)
      );
    });
    if (sort === "price_asc") return selected.sort((a, b) => a.price - b.price);
    if (sort === "price_desc")
      return selected.sort((a, b) => b.price - a.price);
    if (sort === "discount_desc")
      return selected.sort(
        (a, b) =>
          discountPercent(b.mrp, b.price) - discountPercent(a.mrp, a.price),
      );
    return selected;
  }, [products, query, category, size, inStock, price, sort]);
  const page = Math.min(
    Math.max(1, Math.floor(Number(params.get("page"))) || 1),
    Math.max(1, Math.ceil(filtered.length / 12)),
  );
  const shown = filtered.slice((page - 1) * 12, page * 12);
  const activeCategory = categories.find(
    (item) =>
      item.slug === category ||
      item.name.toLowerCase() === category.toLowerCase(),
  );
  const title = query
    ? `Results for “${query}”`
    : (activeCategory?.name ??
      (pathname === "/search" ? "Find your next piece." : "The collection."));
  const activeCount = [category, price, size, inStock ? "in" : ""].filter(
    Boolean,
  ).length;
  const chips = [
    ...(query ? [{ key: "q", label: `Search: ${query}` }] : []),
    ...(category
      ? [{ key: "category", label: activeCategory?.name ?? category }]
      : []),
    ...(price
      ? [
          {
            key: "price",
            label: budgets.find((item) => item.value === price)!.label,
          },
        ]
      : []),
    ...(size ? [{ key: "size", label: "Size " + size }] : []),
    ...(inStock ? [{ key: "stock", label: "In stock" }] : []),
  ];
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>{pathname === "/search" ? "Search" : "Shop"}</span>
        </nav>
        <header className={styles.heading}>
          <p className={styles.kicker}>
            {query ? "A CLOSER LOOK" : "FOOTWEAR & MENSWEAR"}
          </p>
          <h1>{title}</h1>
          <p>
            Find the pieces that feel like you. Explore, refine, make them
            yours.
          </p>
        </header>
        <form
          className={styles.searchBox}
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            update({ q: String(data.get("q") ?? "").trim() });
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
            type="search"
            maxLength={100}
            placeholder="Try a product, colour or collection…"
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
            Filters{activeCount > 0 ? ` (${activeCount})` : ""}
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
              {activeCount > 0 && (
                <button
                  onClick={() =>
                    update({
                      category: null,
                      price: null,
                      size: null,
                      stock: null,
                    })
                  }
                >
                  Reset
                </button>
              )}
            </div>
            <fieldset disabled={loading || unavailable}>
              <legend>Collection</legend>
              <label>
                <input
                  type="radio"
                  name="category"
                  checked={!category}
                  onChange={() => update({ category: null })}
                />
                <span>All pieces</span>
                <small>{products.length}</small>
              </label>
              {categories.map((item) => (
                <label key={item.slug}>
                  <input
                    type="radio"
                    name="category"
                    checked={category === item.slug || category === item.name}
                    onChange={() => update({ category: item.slug })}
                  />
                  <span>
                    {item.name === "Men's Leather Shoes"
                      ? "Leather shoes"
                      : item.name}
                  </span>
                  <small>
                    {
                      products.filter(
                        (product) =>
                          product.categorySlug === item.slug ||
                          product.category === item.name,
                      ).length
                    }
                  </small>
                </label>
              ))}
            </fieldset>
            <fieldset disabled={loading || unavailable}>
              <legend>Price</legend>
              {budgets.map((item) => (
                <label key={item.value}>
                  <input
                    type="radio"
                    name="price"
                    checked={price === item.value}
                    onChange={() => update({ price: item.value })}
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </fieldset>
            <div className={styles.size}>
              <label htmlFor="catalog-size">Size</label>
              <select
                id="catalog-size"
                value={size}
                onChange={(event) => update({ size: event.target.value })}
                disabled={loading || unavailable}
              >
                <option value="">All sizes</option>
                {sizes.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
            <label className={styles.stock}>
              <input
                type="checkbox"
                checked={inStock}
                onChange={(event) =>
                  update({ stock: event.target.checked ? "in" : null })
                }
                disabled={loading || unavailable}
              />
              In stock only
            </label>
            <div className={styles.assistance}>
              <strong>A little guidance?</strong>
              <p>Our team can help with sizes, products and your next order.</p>
              <Link href="/contact">
                Speak with us <ArrowIcon width={15} />
              </Link>
            </div>
          </aside>
          <section className={styles.results} aria-label="Product results">
            <div className={styles.controls}>
              <p role="status">
                {loading
                  ? "Loading pieces…"
                  : unavailable
                    ? "Collection unavailable"
                    : filtered.length === 0
                      ? "0 pieces"
                      : `${(page - 1) * 12 + 1}–${Math.min(page * 12, filtered.length)} of ${filtered.length} pieces`}
              </p>
              <label>
                <span className="srOnly">Sort products</span>
                <select
                  value={sort}
                  onChange={(event) => update({ sort: event.target.value })}
                  disabled={loading || unavailable}
                >
                  {sortModes.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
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
                    aria-label={"Remove " + chip.label}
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
                {Array.from({ length: 6 }, (_, index) => (
                  <div className={styles.skeleton} key={index} />
                ))}
              </div>
            ) : unavailable ? (
              <div className={styles.empty} role="alert">
                <SearchIcon width={30} height={30} />
                <h2>The collection is taking a moment.</h2>
                <p>
                  We couldn’t load current products. Please try again shortly.
                </p>
                <button onClick={retry}>Try again</button>
              </div>
            ) : shown.length > 0 ? (
              <div className={styles.grid}>
                {shown.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <SearchIcon width={30} height={30} />
                <h2>Nothing quite matches yet.</h2>
                <p>Try another search or remove a filter to see more pieces.</p>
                <button onClick={clear}>Explore all pieces</button>
              </div>
            )}
            {!loading && !unavailable && filtered.length > 12 && (
              <nav className={styles.pagination} aria-label="Product pages">
                <button
                  disabled={page === 1}
                  onClick={() => update({ page: String(page - 1) })}
                >
                  ← Previous
                </button>
                <span>
                  Page {page} of {Math.ceil(filtered.length / 12)}
                </span>
                <button
                  disabled={page * 12 >= filtered.length}
                  onClick={() => update({ page: String(page + 1) })}
                >
                  Next →
                </button>
              </nav>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
