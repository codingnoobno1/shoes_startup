# Luca Brasi International — Next.js Temporary Improvements Plan (Pre–Spring Boot Migration)

> **Purpose:** Bridge the current Next.js 16 / React 19 storefront (`shoes_startup`) to satisfy **all immediate client requirements from Luca Brasi International & Tarun** for client review, soft launch, and early sales — **without creating throwaway work** before the backend shifts to **Spring Boot (Java 21) + PostgreSQL on an Azure VM**.

---

## 1. Guiding Principle: Zero Throwaway Work

Because backend ownership (catalog, dynamic pricing/offers, 20 dealer coupons, Razorpay orders/webhooks, reviews, enquiries, order tracking, admin RBAC + audit logs) is migrating to **Spring Boot on Azure VM**, every temporary Next.js improvement MUST follow three rules:

1. **Adapter-First Data Access:** Route all storefront & admin reads/writes through a single typed adapter (`src/lib/storefront-api.ts`) using DTOs that mirror the planned Spring Boot `/api/v1/*` contract. When `NEXT_PUBLIC_API_BASE_URL` is unset, the adapter falls back to temporary Next.js API routes / seed data; when set, it talks directly to Spring Boot.
2. **UI Built Once, Kept Forever:** All customer-facing UX (shopping cart, Amazon/Flipkart product listings, gallery/video viewer, size chart, reviews UI, related products, branded social sharing, partner page, policies, order tracker) lives permanently in Next.js.
3. **Low-Disk CI Workflow Preserved:** Follow [`docs/CICD.md`](CICD.md) — validate every pull request / push through `.github/workflows/quality.yml` (`eslint --max-warnings=0`, `tsc --noEmit`, `next build`).

---

## 2. Client Requirement Conflicts to Confirm with Tarun Before UI Implementation

Two overlapping requirement briefs were shared (Brief A from **Luca Brasi International** and Brief B from **Tarun**). Resolve these four items before locking final design/copy:

| # | Area | Brief A (Luca Brasi International) | Brief B (Tarun) | Current Codebase (`main`) | Recommended Temporary Resolution |
|---|---|---|---|---|---|
| 1 | **Theme & Colour Palette** | **Black & champagne gold**, elegant typography | **Royal blue background, white text, subtle gold highlights** | Default `Royal Heritage` uses dark navy header/hero + **light porcelain (`#F6F3EC`)** page body; `Noir Atelier` uses black + **platinum** (not champagne gold) | Add two dedicated Theme Studio presets — **Royal Blue Prestige** (royal blue canvas, white text, gold accents) & **Noir Champagne** (black + champagne gold) — for instant side-by-side approval; hide Theme Studio behind `NEXT_PUBLIC_ENABLE_THEME_STUDIO` before public launch. |
| 2 | **Landing Page (`/`)** | Introduces *The Luca Brasi Brand* (Philosophy, Team, Quality) + categories/products | **Direct Shopping Page** at root URL (`/`), Priority #1 | `/` opens `<Shop />` directly; `/about` is a minimal 2-paragraph page | Keep `/` as Direct Shopping (Tarun's explicit Priority #1) with a compact Brand Story band linking to upgraded `/about` (*The Luca Brasi Brand*). |
| 3 | **Top Navigation Labels** | 4 pages: Brand, Shop Now, Become a Partner, Contact | 5 exact items: **About Us, Contact Us, Shop Now, Become a Distributor, Work With Us** | Shortened labels (`Shop`, `About us`, `Distribute`, `Work with us`, `Contact`) | Use Tarun's exact 5 labels in the header (`Shop Now`, `About Us`, `Become a Distributor`, `Work With Us`, `Contact Us`) and host all 4 Partner tracks on `/become-a-distributor` (with `/partner` redirect/alias). |
| 4 | **Launch Categories** | Leather Footwear, Men's Cotton Shirts, Blazers (Vests & Innerwear later) | Launch all 5 (Men's Leather Shoes, Shirts, Blazers, Vests, Innerwear) + provision for **8–10 categories** | Rigid 5-item `Category` TypeScript union in `src/data/catalog.ts` (1 product each) | Keep all 5 active now and refactor into a data-driven **10-category registry** (5 active + 5 ready-to-toggle slots) so categories can be enabled/disabled without code changes. |

---

## 3. Current Codebase Baseline Audit

Audit of `main` (`1fb08d6`) against every client requirement:

| Area | Current Implementation | Exact Gap Found in Code |
|---|---|---|
| **Shopping Cart** | `src/components/header.tsx:56` | `<span className="bagCount">0</span>` is **hardcoded to `0`**. No cart store, no "Add to Cart", no multi-item checkout. Clicking the bag icon opens `/checkout` silently defaulted to `products[0]` (`checkout.tsx:45`). |
| **Checkout & Razorpay** | `src/components/checkout.tsx`, `src/app/api/payments/*` | Single-item query-param checkout only. `address`, `city`, `pincode` inputs (`checkout.tsx:135-137`) lack `name` attributes. Payment buttons (`upi`/`gpay`/`card`) do not configure Razorpay display preferences. `/api/payments/create-order` ignores admin pricing & coupons, caps qty at 5, and **no `/api/payments/webhook`** exists. |
| **20 Dealer Coupons** | `src/components/pricing-admin.tsx`, `src/components/checkout.tsx:166`, `src/components/admin-dashboard.tsx:238` | Managed in browser `localStorage` only. Clicking **Apply** in checkout unconditionally returns `"Dealer coupons are inactive in this storefront prototype."` `/admin` `CouponsView` hardcodes `Active codes: 0`. |
| **Product Catalog & Media** | `src/data/catalog.ts`, `src/components/product-detail.tsx` | Only 5 products; `gallery: Array(5).fill(product.image)` repeats 1 image 5 times using CSS zoom crops. No `videoUrl`, no size-chart modal, no structured specs table, no variant stock/sold-out flags. |
| **Ratings, Reviews & Related Products** | `src/components/product-detail.tsx:80` | Only renders a static badge `★ 4.8 (126 verified reviews)`. **No** review list, **no** rating histogram, **no** review form, **no** related products section. |
| **Social Sharing & Branded OG Preview** | `src/components/product-detail.tsx:29-37`, `src/app/product/[slug]/page.tsx:12-21` | Basic WhatsApp & Facebook links only on detail page (not on product cards). WhatsApp text omits price & discount. `generateMetadata` lacks branded dynamic OG card (`opengraph-image.tsx`), `openGraph.title` with price, and Twitter card tags. |
| **Shop Filters & Marketplace Nav** | `src/components/shop.tsx:34-42` | `marketplaceNav` category links are dead `#marketplace-categories` anchors that don't filter. No sorting (price/discount) and no size/colour filters. |
| **Brand Page (`/about`)** | `src/app/about/page.tsx` | 27-line placeholder. Missing *Our Philosophy*, *Meet the Luca Brasi Team*, *The Luca Brasi Quality Commitment*, and category/product showcase. |
| **Partner Page (`/become-a-distributor`)** | `src/app/become-a-distributor/page.tsx`, `src/components/inquiry-form.tsx` | Missing the **4 business association tracks** (Authorised Dealership, Distributor & Retail, Corporate & Bulk, Institutional & Corporate) and the **₹35,000 / ₹60,000 / ₹1.5 Lakh** participation tiers. `InquiryForm` only toggles local React state (`setSubmitted(true)`) with zero backend/email delivery. |
| **Contact, Policies & Order Tracking** | `src/app/contact/page.tsx`, `src/components/footer.tsx` | Contact page lacks WhatsApp support CTA, customer care phone/hours, social media links, and FAQs. **Missing** `/returns`, `/privacy`, `/terms`, and `/track-order`. Public header & footer expose `/admin` links directly. |
| **Admin & Daily Offers** | `src/components/admin-dashboard.tsx`, `src/components/pricing-admin.tsx` | `/admin` is 100% hardcoded static demo arrays and ignores `/admin/pricing` changes. No quick offer presets (`Startup Offer`, `Launch Offer`, `Limited Period Offer`), no daily bulk discount adjuster, and **no auth guard** on `/admin*`. |

---

## 4. Prioritized Temporary Next.js Improvements Backlog

### Priority P0 — Core Commerce & Approval Blockers (Build First)

#### T-01: Persistent Multi-Item Shopping Cart & Slide-Out Bag Drawer
- **Files:** New `src/lib/cart-store.ts`, new `src/components/cart-drawer.tsx`; update `src/components/header.tsx`, `src/components/product-detail.tsx`, `src/components/product-card.tsx`, `src/components/checkout.tsx`.
- **Scope:**
  - Implement `CartItem` (`productId`, `slug`, `name`, `image`, `size`, `colour`, `quantity`, `unitPrice`, `mrp`) persisted in `localStorage` (`lbi-cart-v1`) via `useSyncExternalStore` (hydration-safe, matching `catalog-pricing.ts`).
  - Replace hardcoded `<span className="bagCount">0</span>` in `header.tsx` with live total item count and drawer trigger.
  - Add **Add to Bag** alongside **Buy Now** on `product-detail.tsx`, plus quick-view / quick-add on `product-card.tsx`.
  - Support full multi-item line items, quantity adjustment, item removal, free-delivery progress bar (`₹2,999+`), and empty-bag state in `checkout.tsx` (preserving single-item query-param Buy Now fallback).
- **Spring Boot Handoff:** Cart store syncs seamlessly to `POST /api/v1/orders` with `items: [{ productId, variantSku, size, colour, quantity }]`.

#### T-02: Wire 20 Dealer Coupons End-to-End (Admin ↔ Checkout)
- **Files:** New `src/lib/coupons-store.ts`; update `src/components/pricing-admin.tsx`, `src/components/checkout.tsx`, `src/components/admin-dashboard.tsx`, `src/data/catalog.ts`.
- **Scope:**
  - Extract shared coupon state (`lbi-dealer-coupons-v1`) out of `pricing-admin.tsx` into `src/lib/coupons-store.ts`, expanding each of the 20 seeded coupons (`LBI-DEALER-01`..`LBI-DEALER-20`) with `validFrom`, `validUntil`, `maxUses`, `usageCount`, and `minOrderAmount`.
  - Enable real **Apply / Remove** coupon logic in `checkout.tsx` (case-insensitive trim, checks `active`, date window, min order value, usage limit), deducting dealer discount from subtotal and showing a clear savings line item.
  - Sync `CouponsView` in `admin-dashboard.tsx` to display live active count, assigned dealers, and quick toggle instead of hardcoded `0`.
- **Spring Boot Handoff:** Swap `validateCoupon()` call to `POST /api/v1/coupons/validate`; server becomes single source of truth.

#### T-03: Fix Checkout Form, Payment Method Routing & Razorpay Payload
- **Files:** `src/components/checkout.tsx`, `src/app/api/payments/create-order/route.ts`, `src/app/api/payments/verify/route.ts`, new `src/app/api/payments/webhook/route.ts`.
- **Scope:**
  - Add missing `name` attributes (`address`, `city`, `state`, `pincode`) to checkout form fields and validate 6-digit Indian PIN code + 10-digit Indian mobile number.
  - Map the customer's selected payment method (`upi`, `gpay`, `card`) into Razorpay Checkout `config.display` preferences so UPI QR / Google Pay / Debit & Credit Cards highlight cleanly.
  - Upgrade `/api/payments/create-order` to accept multi-item `items[]`, customer delivery metadata, and optional `couponCode` (validated server-side).
  - Add `/api/payments/webhook/route.ts` with constant-time `X-Razorpay-Signature` (`RAZORPAY_WEBHOOK_SECRET`) verification skeleton, ready to migrate directly to Spring Boot + PostgreSQL idempotency table.

#### T-04: Theme Alignment (Royal Blue Dark + Noir & Champagne Gold + Preview Gate)
- **Files:** `src/data/themes.ts`, `src/app/globals.css`, `src/components/theme-engine.tsx`, `.env.example`.
- **Scope:**
  - Add **Theme 10 — Royal Blue Prestige** (deep royal blue page canvas `#07162F` / `#0B1E40`, elevated navy cards `#102854`, crisp white text `#FFFFFF`, subtle gold accents `#C9A45D`) matching Tarun's Brief B Req #8 verbatim.
  - Add **Theme 11 — Noir Champagne** (true obsidian black `#090A0C`, charcoal surfaces `#15171C`, white typography `#F8F7F4`, champagne gold `#D4B475`) matching Brief A verbatim.
  - Gate the floating **Theme Studio** button behind `process.env.NEXT_PUBLIC_ENABLE_THEME_STUDIO === "true"` or URL query `?preview=themes`, so clients can compare live while public shoppers get an uncluttered luxury storefront.

---

### Priority P1 — Client-Required Pages, Merchandising & Branded Sharing

#### T-05: Header Navigation Alignment & Upgraded Partner / Dealership Page
- **Files:** `src/components/header.tsx`, `src/app/become-a-distributor/page.tsx`, `src/components/inquiry-form.tsx`, optional alias `src/app/partner/page.tsx`.
- **Scope:**
  - Update primary navigation labels in `header.tsx` to match Tarun's exact list: **Shop Now**, **About Us**, **Become a Distributor**, **Work With Us**, **Contact Us** (keeping mobile navigation clean and removing the public `/admin` link from customer nav).
  - Restructure `/become-a-distributor` into the **4 required business association sections** (with clean content slots ready for client copy):
    1. Authorised Dealership
    2. Distributor & Retail Partnerships
    3. Corporate & Bulk Orders
    4. Institutional & Corporate Sales
  - Provide **one unified dealer application / enquiry form** with a required **Participation Category / Investment Tier** selector (`₹35,000`, `₹60,000`, `₹1.5 Lakh`, `Corporate / Bulk Order`, `Institutional Sales`) plus optional GST/business details.

#### T-06: Branded Social Media Product Sharing & Dynamic OpenGraph Cards
- **Files:** `src/components/product-detail.tsx`, `src/components/product-card.tsx`, `src/app/product/[slug]/page.tsx`, new `src/app/product/[slug]/opengraph-image.tsx`.
- **Scope:**
  - Add WhatsApp, Facebook, Copy Link, and mobile `navigator.share` buttons on `product-detail.tsx` **and** a compact Share trigger on `product-card.tsx` (Tarun Req #4: sharing on individual listings).
  - Enrich WhatsApp share payload with product name, selling price, MRP, percentage discount, active offer badge, and canonical product URL.
  - Implement `src/app/product/[slug]/opengraph-image.tsx` using Next.js `ImageResponse` (1200×630) rendering a **branded Luca Brasi International preview card** (monogram, product photograph, product name, selling price, MRP strikethrough, discount pill, and direct shop CTA) + full `openGraph` & `twitter` metadata in `page.tsx`.

#### T-07: Complete Product Detail Experience (Reviews, Related Products, Video, Size Chart, Specs)
- **Files:** `src/data/catalog.ts`, `src/components/product-detail.tsx`, new `src/components/product-reviews.tsx`, new `src/components/size-guide-modal.tsx`.
- **Scope:**
  - Add `videoUrl?: string`, `specifications: { label: string; value: string }[]`, `variantStock?: Record<string, number>`, and `reviews[]` fields to `Product` in `catalog.ts`.
  - Render a **Customer Ratings & Reviews** section under every product (overall star average, 5→1 rating distribution bars, review cards, and a "Write a Review" form backed by temporary local/API state).
  - Render **Related Products / Complete the Look** recommendations grid below the product detail.
  - Add an interactive **Size Guide Modal** (Footwear UK/EU/CM table + Apparel S–XXL / 36–46 chest & shoulder chart) replacing the 1-line text notice.
  - Support real 4–5 distinct photography paths per product (and an optional video slide in the gallery) so swapping in final photography requires only dropping images into `public/products/` (and later Azure Blob CDN URLs).

#### T-08: 8–10 Category Provision & Amazon/Flipkart-Style Merchandising Controls
- **Files:** `src/data/catalog.ts`, `src/components/shop.tsx`, `src/components/product-card.tsx`.
- **Scope:**
  - Refactor hardcoded 5-category `Category` union into a data-driven `CategoryDefinition[]` registry supporting **10 categories**:
    - Active at launch (5): `Men's Leather Shoes`, `Shirts`, `Blazers`, `Vests`, `Innerwear`
    - Provisioned / Ready-to-Enable (5): `Trousers`, `Belts & Wallets`, `Jackets & Coats`, `Formal Accessories`, `Gift Sets`
  - Add **Sort** (`Featured`, `Price: Low to High`, `Price: High to Low`, `Highest Discount`) and **Colour / Size filter** pills in `shop.tsx`.
  - Wire the `marketplaceNav` department links (`shop.tsx:34-42`) so clicking them sets the active category and scrolls smoothly to `#collection`.

#### T-09: Upgraded Brand Page, Contact Page, Order Tracking & Legal Policy Pages
- **Files:** `src/app/about/page.tsx`, `src/app/contact/page.tsx`, `src/components/footer.tsx`, new `src/app/returns/page.tsx`, new `src/app/privacy/page.tsx`, new `src/app/terms/page.tsx`, new `src/app/track-order/page.tsx`.
- **Scope:**
  - **`/about` ("The Luca Brasi Brand"):** Structured into the 3 required compact sections — *Our Philosophy*, *Meet the Luca Brasi Team* (founder + leadership cards with clean placeholder slots for client copy), and *The Luca Brasi Quality Commitment* — followed by a curated category & signature piece showcase.
  - **`/contact` ("Contact Luca Brasi"):** Keep `218, Lakshmi Garden, Yamuna Nagar, Haryana` & `lucabrasiinternational@gmail.com`; add WhatsApp Support button (`NEXT_PUBLIC_WHATSAPP_NUMBER`), Customer Care phone/hours slot, social links (Instagram, Facebook, LinkedIn), and an interactive **FAQs** accordion.
  - **Footer Legal Pages:** Add `/returns` (Returns, Exchanges & Refunds), `/privacy` (Privacy Policy), and `/terms` (Terms & Conditions) alongside existing `/shipping`, linked cleanly in `footer.tsx` (and remove public `Admin demo` link from customer footer).
  - **`/track-order`:** Order ID + Phone/Email lookup form displaying the 6-stage Yamuna Nagar fulfillment timeline (Order Confirmed → QC → Packed → Courier Handover → In Transit → Delivered), ready to connect to Spring Boot `GET /api/v1/orders/{orderCode}/tracking`.

---

### Priority P2 — Temporary Operations, Daily Offers & Brand Engagement

#### T-10: Promotional Offer Presets, Daily Bulk Discounts & Basic Admin Protection
- **Files:** `src/components/pricing-admin.tsx`, `src/components/admin-dashboard.tsx`, new `src/middleware.ts` (or Next.js 16 `proxy.ts` convention — verify against Next 16.2 before creating).
- **Scope:**
  - Add quick-select promotional offer presets (`Startup Offer`, `Launch Offer`, `Limited Period Offer`, `Festival Privilege`, custom text) plus a **Daily Discount % Bulk Action** (apply e.g. 25% off across a category or full catalog in one click, auto-recalculating selling price from MRP).
  - Add **Export / Import JSON** on `/admin/pricing` so Tushar/Tarun can share or back up pricing/coupon configs before the Spring Boot DB goes live.
  - Add lightweight environment-gated protection (`ADMIN_BASIC_AUTH_USER` / `ADMIN_BASIC_AUTH_PASS`) on `/admin*` routes so admin previews are not publicly editable.

#### T-11: Live Temporary Enquiry API Route (`/api/enquiries`)
- **Files:** New `src/app/api/enquiries/route.ts`; update `src/components/inquiry-form.tsx`.
- **Scope:**
  - Validate payload (`type`, `name`, `email`, `phone`, `company`, `location`, `partnershipTrack`, `investmentTier`, `message`, `consent`), enforce honeypot field + basic in-memory IP rate limit.
  - Dispatch notification via configurable webhook / Resend / SMTP env var (graceful fallback log + WhatsApp prefilled escalation button when email credentials aren't set yet).
  - Matches future Spring Boot `POST /api/v1/enquiries` schema 1:1.

#### T-12: Creative Feature — "Share Your Style – Luca Brasi"
- **Files:** New `src/components/share-your-style.tsx` (embedded on `/product/[slug]` and/or `/style`).
- **Scope:**
  - Interactive outfit pairing card ("Pair this Oxford with Regent Sateen Shirt & Imperial Tailored Blazer") letting customers pick their favourite look and share a branded *"Share Your Style – Luca Brasi"* summary to WhatsApp / Facebook / Copy Link.

---

### Priority P3 — Spring Boot Migration & Azure VM Deployment Readiness

#### T-13: Typed Backend API Adapter (`src/lib/storefront-api.ts`)
- **Files:** New `src/lib/storefront-api.ts`, `src/types/api.ts`.
- **Scope:**
  - Centralize all data calls (`listCategories`, `listProducts`, `getProductBySlug`, `validateCoupon`, `createOrder`, `verifyPayment`, `trackOrder`, `submitEnquiry`, `listReviews`, `submitReview`, `adminUpdatePricing`, `adminUpdateCoupons`).
  - Switch cleanly between temporary local/Next.js mode and live Spring Boot mode via `NEXT_PUBLIC_API_BASE_URL` (e.g. `https://api.lucabrasiinternational.com`).

#### T-14: Containerization & Security Headers (`next.config.ts`)
- **Files:** `next.config.ts`, new `Dockerfile`, new `.dockerignore`.
- **Scope:**
  - Enable `output: "standalone"` in `next.config.ts` for lean Node 22 Docker builds (deployable on Azure VM alongside Spring Boot behind Caddy/Nginx, or on Vercel pointing to the Azure VM Spring Boot API).
  - Configure `images.remotePatterns` for Azure Blob Storage / CDN product photography.
  - Add production HTTP security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`).

---

## 5. Next.js → Spring Boot Ownership Handoff Matrix

| Capability | Temporary Next.js (Phase 1) | Permanent Spring Boot + Azure VM (Phase 2) |
|---|---|---|
| Storefront UI, SSR, SEO, Dynamic OG Image | Next.js App Router | **Stays in Next.js** (fetches catalog via Spring Boot API with ISR/tag revalidation) |
| Shopping Cart State | Client `localStorage` (`lbi-cart-v1`) | Client cart synced with server validation on checkout (`POST /api/v1/orders`) |
| Product Catalog & 8–10 Categories | `src/data/catalog.ts` + `storefront-api.ts` | Spring Boot `CatalogService` + PostgreSQL + Azure Blob CDN media |
| MRP / Selling Price / Daily Offers | `/admin/pricing` (`localStorage` + JSON export) | Spring Boot `PricingService` + `price_audit_log` table |
| 20 Dealer Coupons | `coupons-store.ts` (browser-synced) | Spring Boot `CouponService` + atomic redemption counter in PostgreSQL |
| Razorpay Orders, Verification & Webhooks | `/api/payments/create-order`, `verify`, `webhook` | Spring Boot `PaymentService` + idempotent `payment_events` table + webhook listener |
| Order Tracking & Logistics API | `/track-order` UI + static status lookup | Spring Boot `OrderService` + Shiprocket/Delhivery API + WhatsApp/Email alerts |
| Distributor / Contact / Career Enquiries | `/api/enquiries` + SMTP/webhook | Spring Boot `EnquiryService` + PostgreSQL + CRM/Email notifications |
| Product Reviews | Temporary UI + local/API store | Spring Boot `ReviewService` + moderation & verified-purchase check |
| Admin Authentication & RBAC | Basic env auth middleware on `/admin*` | Spring Security JWT / HTTP-only cookie sessions (`ADMIN`, `CATALOG_EDITOR`, `OPS`) + audit trail |

---

## 6. Suggested Execution Order & Verification

1. **Confirm 4 client decisions** with Tarun (Section 2: theme direction, copy for Philosophy/Team/Quality, final dealership tier copy for ₹35k/₹60k/₹1.5L, WhatsApp support number & product photos).
2. **Sprint 1 (P0 — T-01 to T-04):** Cart + Bag Drawer, 20 Dealer Coupons wired to Checkout, Checkout & Razorpay fixes, Royal Blue Prestige + Noir Champagne themes.
3. **Sprint 2 (P1 — T-05 to T-09):** Exact Nav + 4-track Partner page, Branded OG image & social sharing, Reviews + Related Products + Size Chart, 10-category registry + Sort/Filters, Brand/Contact/Track-Order/Legal Policy pages.
4. **Sprint 3 (P2 + P3 — T-10 to T-14):** Daily offer presets & admin guard, `/api/enquiries`, "Share Your Style", `storefront-api.ts` adapter, `output: "standalone"` + security headers.
5. **CI Gate:** Push each sprint on a feature branch and verify `.github/workflows/quality.yml` (`npm run lint`, `npm run typecheck`, `npm run build`) passes cleanly with zero warnings before merging to `main`.
