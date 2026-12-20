# Store, catalog and checkout structure audit

Status: original pre-implementation audit and target design. See the [implementation and rollout notes](../../lucabrasi-backend/docs/STORE_CATALOG_IMPLEMENTATION.md) for what has now been built and verified, and the remaining inventory boundaries.

## Confirmed requirements

- Main Admin onboards brand partners and stores and assigns their deal type.
- Catalog ownership and partner capabilities depend on that deal; do not assume every partner is a seller or gets product-edit permissions.
- Customers can browse by store, product type, or both, from the main storefront.
- One store per cart and checkout for the first version.
- Keep the existing Java backend, Next.js storefront and PostgreSQL; this design does not require an additional hosted service.

## What works now and what is missing

Reviewed backend `fa2dc6b` plus the local onboarding/Message Studio draft, and storefront `8dab5e5`. Live checks used public GET endpoints only. Negative-flow tests used an isolated H2 database with mocked mail and disabled payment credentials; no production records, payments or emails were created.

| Area | Evidence | Consequence |
| --- | --- | --- |
| Public catalog | Live `/api/v1/products` returns five products. `/products?category=shirts` returns the shirt. | Basic product/category browsing works. |
| Store ownership | `Product` references `Category`, but no store or partner. `BrandPartner` is a business/dispatch record; there is no public store entity. | Store catalogs, ownership checks and store-specific search cannot be implemented reliably with the current model. |
| Onboarding authority | Current security rules allow both Admin and Operations to save brand partners. | The requested Main Admin onboarding/deal approval boundary needs explicit enforcement; Operations access alone must not grant these powers. |
| Store search | Live `/products?store=nonexistent-audit-store` returns all five products, just like the unfiltered request. The controller accepts only category, q and sort. | A store query currently has no meaning; adding a visual dropdown alone would mislead customers. |
| Search scale | `CatalogService.listStorefrontProducts` loads every active product and filters/sorts in Java. The storefront downloads all products and then filters/paginates again. | Paging in the UI does not bound database work, response size or browser memory. |
| Search consistency | Browser search matches all words across colours/sizes/material too; backend search uses one substring across a narrower set of fields. Live `q=shirt` also matches a vest because its description mentions shirts. | Results change depending on which search implementation is used. A type selection must be an exact taxonomy filter. |
| Product withdrawal | Isolated regression: disabling a product still leaves its public detail endpoint returning HTTP 200. | A product removed from lists remains publicly visible through its URL. |
| Category withdrawal | Isolated regression: disabling the shoes category still leaves its active product in public category results. | Visibility policy is inconsistent across category, listing and detail pages. |
| Sellable variants | Sizes and colours are JSON lists; stock is one number per product. Isolated regression: checkout accepts size `99` and colour `NotSold` for the seeded shoe. | The server can accept an order for an option the store does not sell, and cannot track each size/colour's actual stock. |
| Delivery coverage | PIN rules are CSV/prefix strings. Serviceability returns standard courier availability for any syntactically valid PIN; checkout does not enforce a store-specific coverage decision. | This is a platform courier assumption, not evidence that a particular future store can fulfil an order. |
| Dispatch attribution | Orders have an assigned brand partner, but items have no selling-store identity. | Assigning a fulfilment partner is different from recording who sold the products. |
| Cart identity | Cart lines identify product slug, size and colour; they have no store or listing ID. | The same shared product sold by two stores would currently collapse into one cart identity. Use listing/variant identity and enforce the one-store rule on the server too. |

Earlier audit blockers also remain: oversold cancellations can create stock, reopening a paid order misses stock reconciliation, paused riders retain working sessions, and operational mail has a separate budget from OTP mail. These belong in the first repair phase.

Evidence in code:

- Backend: `domain/Product.java`, `domain/BrandPartner.java`, `domain/OrderItem.java`, `service/CatalogService.java`, `service/OrderService.java`, `service/PartnerOperationsService.java`, `api/StorefrontApiController.java`.
- Frontend: `src/components/catalog-browser.tsx`, `src/lib/storefront-api.ts`, `src/lib/use-catalog.ts`, `src/lib/cart-store.ts`.
- New catalog regression report: `C:/Users/Tushar Yadav/.codex/worktrees/review-draft/lucabrasi-backend/target/surefire-reports/com.lucabrasi.backend.CatalogAuditRegressionTest.txt` (three tests, three failures demonstrating the defects above).

## Customer-facing hierarchy

```text
Luca Brasi storefront
  Browse stores
    Store A (owned by a partner, operating under its approved deal)
      Shirts -> products -> sellable size/colour variants
      Jeans  -> products -> sellable size/colour variants
      Shoes  -> products -> sellable size/colour variants
    Store B
      Shirts -> products -> sellable size/colour variants
  Browse product types
    Shirts -> products from all eligible stores
    Jeans  -> products from all eligible stores
    Shoes  -> products from all eligible stores
```

Categories are one centrally managed taxonomy reused across stores. Do not create a separate, competing definition of “Shirts” for every partner. A store's category list is derived from its visible listings. Collections such as “Wedding edit” are merchandising groups, separate from product types.

The product brand, the partner business, the public store and the delivery partner are distinct identities. A delivery assignment must never change catalog ownership.

## Deal-controlled onboarding

Main Admin creates the partner, creates its store(s), selects a deal, sets permissions and coverage, then approves publication. Creating a partner does not automatically publish a store, create products or grant administrative access.

Enforce Main Admin permission for partner/store onboarding, deal assignment and publication. Operations may dispatch approved orders and review operational data according to its permissions, without acquiring commercial approval powers. Audit who changed each deal and when.

Suggested starting deal templates, for the business to name and configure:

| Policy | Shared catalog deal | Partner catalog deal |
| --- | --- | --- |
| Product source | Admin selects eligible platform products | Partner-owned products approved for the store |
| Product editing | Platform controls canonical product details | Partner can submit/edit its own drafts if granted permission |
| Price | Platform price or an explicitly permitted store override | Store price within agreed rules |
| Inventory | Platform warehouse or explicit store allocation, as agreed | Partner/store stock location |
| Fulfilment | Platform, store, or an approved provider according to deal | Same explicit selection; do not infer it from catalog ownership |
| Commission | Versioned deal terms | Versioned deal terms |

A hybrid catalog can be added as an explicit capability later; it should not appear by accident through broad permissions. Main Admin may allow or deny product editing, price overrides and self-fulfilment independently. Effective deal versions are immutable once orders reference them. Deal changes apply to future orders; existing orders retain their original commercial terms.

## Relational model

| Entity | Main relationships and rules |
| --- | --- |
| `brand_partners` | Business identity and onboarding status. Reuse the existing entity; keep credentials separate. One business can own several stores. |
| `stores` | Public name, globally unique slug, owner, status, logo, description and dispatch address. Partner stores require an owner partner. A platform-owned store can have no partner owner, using an explicit owner-kind constraint. |
| `store_memberships` | User -> store -> capabilities. Being authenticated as a partner does not grant access to every store. Admin onboarding establishes membership; email matching is not the ownership boundary. |
| `store_deal_versions` | Store, effective version, catalog source, pricing permission, stock/fulfilment policy and commission terms. Enforce one effective deal at a time. |
| `categories` | Global slug, label, optional parent and publication state. Shirts, Jeans and Shoes are types; optional parents include Clothing and Footwear. Prevent category cycles. |
| `products` | Canonical description, media, product brand, category and catalog owner/source. Platform-owned products can be shared only through approved listings. Partner-owned products remain scoped to their owner. |
| `product_variants` | Product, unique SKU, actual size/colour combination and active state. A variant is what the customer orders. Do not manufacture every possible size/colour combination. |
| `store_listings` | Store + product, approved publication status, store merchandising and permitted price policy. Unique `(store_id, product_id)`. Store pages render listings rather than all products. |
| `store_listing_variants` | Listing + variant, sale eligibility and applicable price. Require that the variant belongs to the listing's product. |
| `stock_locations` / `inventory_balances` | Location ownership; balances keyed by `(stock_location_id, variant_id)`, with on-hand and reserved units. Multiple shared-catalog stores can use the same warehouse balance without copying stock. Explicit allocations must be transfers, not duplicate counts. |
| `inventory_reservations` / `inventory_movements` | Order/line/location/variant quantity, lifecycle and unique operation key. Record what was actually reserved, consumed or released. |
| `store_delivery_rules` | Store/fulfilment origin, eligible PIN rules, carrier/service and limits. Rider coverage is separate from the store's ability to accept the order. |
| `customer_orders` / `order_items` | Immutable selling store, deal version and seller identity; item snapshots include listing/variant/SKU, price, tax/discount allocation and stock source. Assigned dispatcher/rider remain separate. |

Use foreign keys, uniqueness and nonnegative balance constraints as well as service validation. Resolve ownership from the authenticated user's memberships; validate any submitted store ID against those memberships. Public DTOs expose only approved store information, not private contact, commission, internal notes or login records.

## Browse and search contract

Main page: prominent search, a “Stores” entry and product-type entries. Search has an explicit scope of Products or Stores, and can combine store and type filters.

Customer routes:

- `/stores`: approved public stores, searchable by store name.
- `/stores/{storeSlug}`: store profile, available types and that store's product listings.
- `/shop?category=shirts`: shirts across visible, eligible stores.
- `/shop?store=store-a&category=shirts&q=linen`: linen matches within Store A's Shirts.
- `/search?q=store-a&scope=stores`: matching stores, with links to their pages.
- Preserve current product URLs during migration; make a shared product's selected store/listing explicit before adding it to the cart.

Backend contracts (new versioned endpoints keep existing consumers compatible):

```text
GET /api/v2/stores?q=...&page=0&size=12
GET /api/v2/stores/{slug}
GET /api/v2/catalog/listings?store=...&category=...&q=...&sizeOption=...&colour=...&stock=in&sort=price_asc&page=0&size=24
GET /api/v2/catalog/listings/{id}
GET /api/v2/stores/{slug}/categories
GET /api/v2/stores/{slug}/serviceability?pincode=135001
```

Return items, paging metadata and filter counts computed under the same visibility rules. Filter and paginate in PostgreSQL before DTO mapping. Bound page size and query length, validate supported sorts, use parameterized predicates and a stable ID tie-breaker. Start with existing PostgreSQL queries/indexes; evaluate full-text search if measured need warrants it. Do not download the whole catalog for every search.

Public visibility is one policy reused by store search, product search, detail, related products, serviceability and checkout: partner eligible (or platform owner), store published, deal effective, listing approved, product active, category active and chosen variant eligible. An unknown store must return an empty result or a clear not-found response, never the global catalog. Unpublished detail pages return 404 to public callers.

Show store name on product cards and product pages. Shared catalog entries across stores must clearly say “Sold by”; changing store may change price and availability. Support loading, unavailable, no-results, out-of-stock and closed-store states. Search/filter URLs must survive refresh, back and forward navigation.

## One-store checkout and reliable fulfilment

1. Add the selected listing and actual variant to the cart, with its store identity. Adding another store's product prompts the customer to keep the current cart or replace it; do not silently discard items.
2. At checkout the server verifies that all listing IDs resolve to the same selling store, that the authenticated customer owns the checkout, and that the store/deal/variant are still eligible. Browser-provided ownership and prices are not authoritative.
3. Validate delivery for that store/origin and chosen service, recalculate price/discount/shipping/tax, and reserve actual inventory atomically. Shared warehouses use one balance even when multiple stores sell the product. Lock balances in a consistent order for multi-line orders.
4. Commit a pending order plus reservation before calling a payment provider. Use a recoverable payment-initiation state and idempotency key instead of holding stock locks during a network call.
5. Provider-confirmed payment converts the same reservation once. Duplicate callbacks do not take more stock. Expiry/failure releases only units held by that reservation; late successful payments require an explicit recovery path rather than falsely claiming allocation.
6. Cancellation, refund and return each have their own lifecycle. A financial refund alone does not imply a physical restock; release unconsumed reservations or record returned goods according to their actual state.
7. Derive dispatch and delivery assignment from the selling store's deal and coverage. Staff overrides require permission, a reason and an audit event. Enforce suspension on existing sessions as well as new logins.

Keep collection of payments and seller commission accounting separate. A new deal must not silently redirect gateway funds or introduce automated partner payouts. Preserve the configured merchant flow and snapshot commission obligations until the business explicitly chooses and integrates a settlement model.

## Code boundaries

Use a modular Java application with thin controllers, application services, domain policies and repositories. Suggested boundaries: Partner/Deal, Store/Access, Catalog/Search, Inventory, Checkout/Payment and Fulfilment. PartnerOperationsService should delegate these responsibilities instead of growing into the owner of every workflow.

Store-scoped repository methods and authorization policies must cover read, write, media, export and background jobs. Shared catalog access is explicit. A partner must never edit a global product solely because its store has a listing for that product. Use bounded queries and fetch plans to prevent per-product category/media queries.

## Migration and delivery sequence

1. Repair the reproducible stock, visibility, variant and session defects; implement a shared email budget. Preserve regression tests.
2. Add store/deal/listing/variant tables and constraints with additive migrations. Create an explicit platform store for the existing catalog. Do not infer product ownership from past dispatch assignments.
3. Keep existing URLs and checkout compatible while adding listing/variant IDs. Reconcile legacy stock with actual size/colour counts before enabling variant-level sales; do not copy the old total into every variant. Preserve existing unpaid and paid order behaviour during the transition.
4. Add Main Admin onboarding and deal assignment, then partner membership controls and catalog approval. Begin with deals the business actually uses.
5. Add store pages and server-side combined search, then enforce one-store carts and the new checkout flow.
6. Validate against PostgreSQL, a locally running frontend/backend and payment sandbox callbacks. Test restore and rollback compatibility before an Azure rollout; do not apply schema edits manually in production.

## Release acceptance checks

| Flow | Required result |
| --- | --- |
| Onboard two stores with different deals | Admin controls permissions; each store sees the permitted catalog, prices, stock and fulfilment mode. |
| Store A attempts Store B product/media/order access | Refused even when the request submits a valid foreign ID. Shared catalog rules do not expose partner-owned drafts. |
| Pause partner with an existing session | Public visibility follows policy; restricted mutations are blocked immediately. Existing paid orders remain available to authorised operations staff for fulfilment. |
| Search Shirts globally, within A, within B | Correct scoped results/counts; no unrelated store products. Unknown store never broadens the search. |
| Withdraw product, listing, category or store | Consistent visibility across list, detail, recommendations and checkout. |
| Checkout unsupported size/colour or stale price | Server rejects unavailable variants and recalculates totals. |
| Cart contains A and B | Server rejects mixed-store checkout even if the browser check is bypassed. |
| Two stores sell the last unit in one warehouse | At most one reservation succeeds. Repeat payment, cancel and release events cannot create or consume extra units. |
| Delivery PIN not served by selected store/service | Customer cannot buy using an unavailable delivery promise; an explicit valid alternative may be offered. |
| Commercial deal changes after checkout | Existing order retains its seller, price, deal and commission snapshots. |
| Large catalog | SQL pagination bounds work; agreed load target is measured using representative stores/products and search combinations. |
| Provider failure, timeout, duplicate event or late payment | Recoverable state, idempotent reconciliation and no double charge, phantom stock or silent lost order. |

Open business detail: exact deal names, commission rules, allowed catalog sources and who fulfils each deal. These are configuration inputs for Main Admin, not assumptions to hard-code into the storefront.
