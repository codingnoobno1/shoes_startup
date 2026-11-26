"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { categoryDefinitions, products as seedProducts, type CategoryDefinition, type Product } from "@/data/catalog";
import { SearchIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { DeliveryChecker } from "@/components/delivery-checker";
import { discountPercent, inr } from "@/lib/money";
import { fetchStorefrontCatalogState } from "@/lib/storefront-api";

type SortMode = "featured" | "price_asc" | "price_desc" | "discount_desc";

export function Shop() {
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(seedProducts);
  const [allCategories, setAllCategories] = useState<CategoryDefinition[]>(categoryDefinitions);
  const [serviceUnavailable, setServiceUnavailable] = useState(false);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("featured");

  useEffect(() => {
    let active = true;
    void fetchStorefrontCatalogState().then((state) => {
      if (!active) return;
      setServiceUnavailable(state.serviceUnavailable);
      if (state.products.length) setCatalogProducts(state.products);
      if (state.categories.length) setAllCategories(state.categories);
    });
    return () => { active = false; };
  }, []);

  const activeCategories = useMemo(
    () => allCategories.filter((item) => item.active),
    [allCategories],
  );
  const upcomingCategories = useMemo(
    () => allCategories.filter((item) => !item.active),
    [allCategories],
  );

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = catalogProducts.filter((product) => {
      const inCategory =
        category === "All" ||
        product.category.toLowerCase() === category.toLowerCase() ||
        product.categorySlug?.toLowerCase() === category.toLowerCase();
      const matches =
        !normalized ||
        `${product.name} ${product.category} ${product.description} ${product.offer}`
          .toLowerCase()
          .includes(normalized);
      return inCategory && matches;
    });

    if (sort === "price_asc") return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === "price_desc") return [...filtered].sort((a, b) => b.price - a.price);
    if (sort === "discount_desc") {
      return [...filtered].sort(
        (a, b) => discountPercent(b.mrp, b.price) - discountPercent(a.mrp, a.price),
      );
    }
    return filtered;
  }, [catalogProducts, category, query, sort]);

  function selectDepartment(nextCategory: string) {
    setCategory(nextCategory);
    const section = document.getElementById("collection");
    section?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      {serviceUnavailable && (
        <div className="checkoutNotice" role="alert" style={{ margin: "12px auto", maxWidth: "1200px" }}>
          <p>Live catalog pricing and inventory service is temporarily reconnecting. Checkout is paused until live pricing is restored.</p>
        </div>
      )}
      <section className="marketplaceHome" aria-label="Marketplace-style shopping home">
        <nav className="marketplaceNav" aria-label="Marketplace categories">
          <button type="button" onClick={() => selectDepartment("All")}><span>☰</span> All departments</button>
          <button type="button" onClick={() => selectDepartment("Men's Leather Shoes")}>Leather shoes</button>
          <button type="button" onClick={() => selectDepartment("Shirts")}>Shirts</button>
          <button type="button" onClick={() => selectDepartment("Blazers")}>Blazers</button>
          <button type="button" onClick={() => selectDepartment("Vests")}>Vests</button>
          <button type="button" onClick={() => selectDepartment("Innerwear")}>Innerwear</button>
          <Link href="/shipping">Pan-India delivery</Link>
          <Link href="/become-a-distributor">Distributor programme</Link>
        </nav>

        <div className="marketplaceMosaic" id="marketplace-categories">
          <Link className="marketplaceLead" href={`/product/${catalogProducts[0].slug}`}>
            <span className="marketplaceLabel">{catalogProducts[0].offer}</span>
            <h1>The Luca Brasi<br />signature collection.</h1>
            <p>Genuine leather footwear, cotton shirts, blazers &amp; menswear at introductory prices.</p>
            <div className="marketplaceLeadImage"><Image src={catalogProducts[0].image} alt={catalogProducts[0].name} fill sizes="(max-width: 800px) 86vw, 34vw" /></div>
            <strong>Shop {catalogProducts[0].name} <span>→</span></strong>
          </Link>

          <div className="marketplaceFeatureGrid">
            {catalogProducts.slice(1, 5).map((product, index) => (
              <Link className={`marketplaceFeature feature-${index + 1}`} href={`/product/${product.slug}`} key={product.id}>
                <span>{product.category}</span>
                <h2>{index === 0 ? "Tailored presence" : index === 1 ? "Everyday cotton luxury" : index === 2 ? "Finish the occasion" : "Refined essentials"}</h2>
                <div><Image src={product.image} alt={product.name} fill sizes="(max-width: 800px) 70vw, 18vw" /></div>
                <small>{product.name} →</small>
              </Link>
            ))}
          </div>

          <div className="marketplaceDealRow" id="marketplace-deals">
            {catalogProducts.slice(0, 5).map((product, index) => (
              <Link className={`marketplaceDeal deal-${index + 1}`} href={`/product/${product.slug}`} key={product.id}>
                <div><span>{product.offer}</span><h3>{product.category}</h3><small>From {inr.format(product.price)} · {discountPercent(product.mrp, product.price)}% off</small></div>
                <figure><Image src={product.image} alt={product.name} fill sizes="(max-width: 800px) 65vw, 15vw" /></figure>
              </Link>
            ))}
          </div>
        </div>

        <div className="marketplaceServiceBar">
          <div><strong>Pan-India tracked delivery</strong><span>Dispatched from Yamuna Nagar</span></div>
          <div><strong>Advance online payment</strong><span>UPI QR, Google Pay &amp; Cards</span></div>
          <div><strong>Dealer discount coupons</strong><span>20 partner codes supported</span></div>
          <div><strong>Business partnerships</strong><span>Dealerships &amp; bulk enquiries</span></div>
        </div>
      </section>

      <section className="hero" aria-labelledby="hero-title">
        <div className="heroCopy">
          <span className="eyebrow">Luca Brasi International · Direct Storefront</span>
          <h1 id="hero-title">Dress like your<br /><em>name matters.</em></h1>
          <p>
            Genuine full-grain leather footwear, crisp cotton shirts, structured blazers and everyday essentials—crafted for presence and delivered across India.
          </p>
          <div className="heroCtaRow">
            <a className="primaryButton" href="#collection">
              Shop the collection <span>↘</span>
            </a>
            <Link className="secondaryOutlineBtn" href="/about">
              The Luca Brasi Brand
            </Link>
          </div>
        </div>
        <div className="heroVisual" aria-label="Featured Bravura Oxford shoes">
          <div className="heroOrb" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={catalogProducts[0].image} alt={catalogProducts[0].name} />
          <div className="heroProductTag">
            <span>01 / Signature piece</span>
            <strong>{catalogProducts[0].name}</strong>
            <small>{inr.format(catalogProducts[0].price)} · {discountPercent(catalogProducts[0].mrp, catalogProducts[0].price)}% off</small>
          </div>
        </div>
        <div className="heroIndex" aria-hidden="true">01</div>
      </section>

      <section className="trustStrip" aria-label="Shopping assurances">
        <div><TruckIcon /><span><strong>Pan-India tracked delivery</strong>Complimentary above ₹2,999</span></div>
        <div><ShieldIcon /><span><strong>Advance online payments</strong>UPI QR, Google Pay, Debit &amp; Credit Cards</span></div>
        <div><span className="trustMonogram">LB</span><span><strong>Luca Brasi quality</strong>Full-grain leather &amp; fine cotton</span></div>
      </section>

      <section className="collection" id="collection" aria-labelledby="collection-title">
        <div className="sectionHeading">
          <div>
            <span className="eyebrow">Explore the collection</span>
            <h2 id="collection-title">Shop Luca Brasi</h2>
          </div>
          <p>
            Browse by category, inspect 4–5 detailed views, choose your size and colour, or share any piece directly on WhatsApp and Facebook.
          </p>
        </div>

        <div className="catalogToolbar">
          <div className="categoryTabs" role="tablist" aria-label="Product categories">
            <button
              className={category === "All" ? "selected" : ""}
              onClick={() => setCategory("All")}
              role="tab"
              aria-selected={category === "All"}
            >
              All
            </button>
            {activeCategories.map((item) => (
              <button
                className={category === item.name ? "selected" : ""}
                onClick={() => setCategory(item.name)}
                role="tab"
                aria-selected={category === item.name}
                key={item.slug}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className="catalogFilterControls">
            <label className="searchBox">
              <SearchIcon />
              <span className="srOnly">Search products</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search shoes, shirts, blazers..."
              />
            </label>
            <label className="sortSelectWrap">
              <span className="srOnly">Sort products</span>
              <select value={sort} onChange={(event) => setSort(event.target.value as SortMode)}>
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="discount_desc">Biggest Discount</option>
              </select>
            </label>
          </div>
        </div>

        <div className="resultLine">
          <span>Showing {visibleProducts.length} pieces</span>
          <span>MRP inclusive of all taxes · Live pricing managed via Spring Admin</span>
        </div>

        {visibleProducts.length ? (
          <div className="productGrid">
            {visibleProducts.map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </div>
        ) : (
          <div className="emptyState">
            <p>No pieces match your filter.</p>
            <button type="button" onClick={() => { setQuery(""); setCategory("All"); setSort("featured"); }}>
              Reset collection
            </button>
          </div>
        )}

        {upcomingCategories.length > 0 && (
          <div className="upcomingCategoriesBar">
            <span>Expanding catalog (provisioned for 10 categories):</span>
            <div>
              {upcomingCategories.map((cat) => (
                <em key={cat.slug}>{cat.name} (Soon)</em>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="deliveryExperience" aria-labelledby="delivery-title">
        <div className="deliveryStory">
          <span className="eyebrow">Delivered with care · Across India</span>
          <h2 id="delivery-title">From Yamuna Nagar<br />to <em>your doorstep.</em></h2>
          <p>Every Luca Brasi order is quality-checked, carefully packed, and handed to a tracked courier partner. You can monitor all 6 dispatch milestones online.</p>
          <div className="deliveryPromises">
            <div><span>01</span><strong>24–48 hr</strong><small>Quality check and dispatch</small></div>
            <div><span>02</span><strong>Tracked</strong><small>6-stage live order tracker</small></div>
            <div><span>03</span><strong>Prepaid</strong><small>UPI QR, Google Pay &amp; Cards</small></div>
          </div>
        </div>
        <div className="deliveryUtility">
          <DeliveryChecker />
          <div className="deliveryBands">
            <div><span>North &amp; major metros</span><strong>2–5 days</strong></div>
            <div><span>West &amp; Central India</span><strong>3–7 days</strong></div>
            <div><span>South, East &amp; Northeast</span><strong>5–9 days</strong></div>
            <div><span>Remote / island locations</span><strong>+2–4 days</strong></div>
          </div>
          <div className="deliveryFooterLinks">
            <Link className="deliveryPolicyLink" href="/shipping">Pan-India shipping policy <span>→</span></Link>
            <Link className="deliveryPolicyLink" href="/track-order">Track an existing order <span>→</span></Link>
          </div>
        </div>
      </section>

      <section className="brandStatement">
        <Image className="brandStatementMark" src="/brand/luca-brasi-monogram.svg" width={290} height={290} alt="" aria-hidden="true" />
        <p>“Style is not the loudest thing in the room.<br />It is the thing the room remembers.”</p>
        <span>Luca Brasi International · Yamuna Nagar, Haryana</span>
        <div className="brandStatementLinks">
          <Link href="/about">Our Philosophy &amp; Team →</Link>
          <Link href="/become-a-distributor">Become a Luca Brasi Partner →</Link>
        </div>
      </section>
    </>
  );
}
