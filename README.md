# Luca Brasi International Storefront (Next.js)

A mobile-first Next.js 16 App Router storefront for **Luca Brasi International**, backed by the **Spring Boot 3.4 + PostgreSQL + On-VM Media Store + Native Spring Admin UI** repository (`https://github.com/codingnoobno1/lucabrasi.git`).

## Key Capabilities

- **Direct-to-Shop Landing (`/`)**: Opens straight into the Luca Brasi catalog with search, sorting (Featured, Price Low→High, Price High→Low, Biggest Discount), 5 active launch categories (`Men's Leather Shoes`, `Shirts`, `Blazers`, `Vests`, `Innerwear`), and data-driven provision for **10 categories**.
- **Royal Blue Prestige & Noir Champagne Themes**: Defaults to Tarun's **Royal Blue background, white text, subtle gold highlights** direction, with **Noir & Champagne Gold** and additional presets available via Theme Studio (`NEXT_PUBLIC_ENABLE_THEME_STUDIO=true` or `?preview=themes`).
- **Shopping Cart, Dealer Coupons & Advance Payments**: Persistent multi-item bag drawer, live header item count, checkout supporting UPI QR Code, Google Pay, Debit & Credit Cards via Razorpay, and server-side validation for **20 unique dealer coupons**.
- **Rich Product Detail (`/product/[slug]`)**: 4–5 photo gallery + video support, interactive Size Guide Modal, Specifications table, **Customer Ratings & Reviews**, **Related Products**, **WhatsApp / Facebook / Copy Link sharing** with dynamic branded OpenGraph preview (`opengraph-image.tsx`), and **"Share Your Style – Luca Brasi"**.
- **Complete Brand, Partner & Legal Pages**:
  - `/about` — *The Luca Brasi Brand* (Our Philosophy, Meet the Team, Quality Commitment)
  - `/become-a-distributor` (`/partner`) — 4 Business Association tracks + unified application form with `₹35,000`, `₹60,000`, and `₹1.5 Lakh` participation tiers
  - `/contact` — Yamuna Nagar address, `lucabrasiinternational@gmail.com`, WhatsApp support CTA, social links & FAQs
  - `/track-order` — Live 6-stage Pan-India order tracking
  - `/shipping`, `/returns`, `/privacy`, `/terms` — Essential footer legal policies
- **Administration on Spring Boot Native UI**: Store administration (products, on-VM image uploads, daily pricing/offers, 20 dealer coupons, orders, enquiries, reviews) runs natively on Spring Boot (`/admin`), configured via `NEXT_PUBLIC_ADMIN_URL`.

## Configuration (`.env.local`)

```bash
cp .env.example .env.local
# Point to your Spring Boot backend on Azure VM:
# NEXT_PUBLIC_API_BASE_URL=https://api.lucabrasiinternational.com
# NEXT_PUBLIC_ADMIN_URL=https://api.lucabrasiinternational.com/admin
```

## Local Development & Verification

```bash
npm install
npm run dev
npm run check   # eslint --max-warnings=0 && tsc --noEmit && next build
```

## Documentation

- [Requirements](docs/REQUIREMENTS.md)
- [Project architecture](docs/PROJECT_ARCHITECTURE.md)
- [Next.js temporary improvements plan](docs/NEXTJS_TEMPORARY_IMPROVEMENTS.md)
- [CI/CD plan](docs/CICD.md)
- [Theme engine and palettes](docs/THEME_ENGINE.md)
