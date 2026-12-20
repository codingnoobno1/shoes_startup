"use client";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowIcon,
  ShieldIcon,
  TruckIcon,
  UserIcon,
  PackageIcon,
} from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { StoreSelect } from "@/components/store-select";
import { useCatalog } from "@/lib/use-catalog";
import { inr } from "@/lib/money";
import styles from "./storefront.module.css";

export function Shop() {
  const { products, categories, loading, unavailable, retry } = useCatalog();
  const signature =
    products.find((product) => product.categorySlug === "leather-shoes") ??
    products[0];
  const blazer = products.find((product) => product.categorySlug === "blazers");
  const collections = categories
    .map((category) => ({
      category,
      product: products.find(
        (product) =>
          product.categorySlug === category.slug ||
          product.category === category.name,
      ),
    }))
    .filter((item) => item.product);
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroCopy}>
          <p className={styles.kicker}>LUCA BRASI INTERNATIONAL</p>
          <h1 id="home-title">
            Presence, in
            <br />
            every detail.
          </h1>
          <p>
            Considered footwear. Refined menswear.
            <br />
            Pieces for the way you carry yourself.
          </p>
          <div className={styles.heroActions}>
            <Link className={styles.goldButton} href="/shop">
              Explore the collection <ArrowIcon width={17} />
            </Link>
            <Link className={styles.storyLink} href="/about">
              Our story <ArrowIcon width={16} />
            </Link>
          </div>
          <span className={styles.heroFootnote}>
            FOOTWEAR &amp; MENSWEAR · DELIVERED ACROSS INDIA
          </span>
        </div>
        <div className={styles.heroVisual}>
          <Image
            src={signature?.image ?? "/products/oxford-shoes.jpg"}
            alt={signature?.name ?? "Luca Brasi leather footwear"}
            fill
            priority
            sizes="(max-width:760px) 100vw,60vw"
          />
          <span className={styles.heroIndex}>THE SIGNATURE EDIT / 01</span>
          {signature && (
            <Link
              className={styles.heroCaption}
              href={"/product/" + signature.slug + (signature.listingId ? `?listing=${signature.listingId}` : "")}
            >
              <span>
                <small>IN FOCUS</small>
                <strong>{signature.name}</strong>
              </span>
              <span>
                {inr.format(signature.price)} <ArrowIcon width={18} />
              </span>
            </Link>
          )}
        </div>
      </section>
      <section className={styles.section} aria-label="Find products and stores">
        <div className={styles.sectionHead}>
          <div>
            <p className={styles.kicker}>SHOP YOUR WAY</p>
            <h2>A store. A style. Your next find.</h2>
          </div>
          <Link href="/stores">
            Browse stores <ArrowIcon width={17} />
          </Link>
        </div>
        <form action="/shop" role="search" className={styles.discoverySearch}>
          <label className="srOnly" htmlFor="home-product-search">
            Search products
          </label>
          <input
            id="home-product-search"
            name="q"
            type="search"
            maxLength={100}
            placeholder="Search shirts, jeans, shoes…"
          />
          <StoreSelect />
          <label className="srOnly" htmlFor="home-product-type">
            Product type
          </label>
          <select id="home-product-type" name="category">
            <option value="">All product types</option>
            {categories.map((category) => (
              <option key={category.slug} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          <button className={styles.navyButton} type="submit">
            Find products <ArrowIcon width={17} />
          </button>
        </form>
      </section>
      <div className={styles.services} aria-label="Shopping with Luca Brasi">
        <Link href="/shipping">
          <TruckIcon />
          <span>
            <strong>Delivered with care</strong>
            <small>Explore our shipping policy</small>
          </span>
        </Link>
        <Link href="/track-order">
          <PackageIcon />
          <span>
            <strong>Follow your order</strong>
            <small>From dispatch to your doorstep</small>
          </span>
        </Link>
        <Link href="/checkout">
          <ShieldIcon />
          <span>
            <strong>Secure online payment</strong>
            <small>Protected checkout with Razorpay</small>
          </span>
        </Link>
        <Link href="/contact">
          <UserIcon />
          <span>
            <strong>A personal touch</strong>
            <small>Our team is here to help</small>
          </span>
        </Link>
      </div>
      {unavailable && (
        <div className={styles.error} role="alert">
          <p>
            We couldn’t load the current collection. Please try again shortly.
          </p>
          <button onClick={retry}>Try again</button>
        </div>
      )}
      <section className={styles.section} aria-labelledby="collections-title">
        <div className={styles.sectionHead}>
          <div>
            <p className={styles.kicker}>A PLACE FOR EVERY PIECE</p>
            <h2 id="collections-title">Find your signature.</h2>
          </div>
          <Link href="/shop">
            Shop all collections <ArrowIcon width={17} />
          </Link>
        </div>
        {loading ? (
          <div className={styles.loading} role="status">
            Preparing the collection…
          </div>
        ) : collections.length > 0 ? (
          <div className={styles.collections}>
            {collections.map(({ category, product }) => (
              <Link
                href={"/shop?category=" + encodeURIComponent(category.slug)}
                className={styles.collectionCard}
                key={category.slug}
              >
                <div>
                  <Image
                    src={product!.image}
                    alt=""
                    fill
                    sizes="(max-width:600px) 45vw,20vw"
                  />
                </div>
                <span>
                  <strong>
                    {category.name === "Men's Leather Shoes"
                      ? "Leather shoes"
                      : category.name}
                  </strong>
                  <ArrowIcon width={16} />
                </span>
                <small>
                  {
                    products.filter(
                      (item) =>
                        item.categorySlug === category.slug ||
                        item.category === category.name,
                    ).length
                  }{" "}
                  {products.filter(
                    (item) =>
                      item.categorySlug === category.slug ||
                      item.category === category.name,
                  ).length === 1
                    ? "piece"
                    : "pieces"}
                </small>
              </Link>
            ))}
          </div>
        ) : (
          !unavailable && (
            <p className={styles.empty}>
              New pieces are on their way. Please check back soon.
            </p>
          )
        )}
      </section>
      <section
        className={styles.section + " " + styles.featured}
        id="collection"
        aria-labelledby="featured-title"
      >
        <div className={styles.sectionHead}>
          <div>
            <p className={styles.kicker}>CHOSEN WITH INTENTION</p>
            <h2 id="featured-title">The signature edit.</h2>
            <p>Good company for your everyday wardrobe.</p>
          </div>
          <Link href="/shop">
            Explore all pieces <ArrowIcon width={17} />
          </Link>
        </div>
        {loading ? (
          <div className={styles.loading} role="status">
            Loading current pieces…
          </div>
        ) : (
          <div className={styles.productGrid}>
            {products.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
      {blazer && (
        <section className={styles.editorial}>
          <div className={styles.editorialImage}>
            <Image
              src={blazer.image}
              alt={blazer.name}
              fill
              sizes="(max-width:760px) 100vw,50vw"
            />
          </div>
          <div className={styles.editorialCopy}>
            <p className={styles.kicker}>THE ART OF GETTING DRESSED</p>
            <h2>
              A little structure.
              <br />A lot of presence.
            </h2>
            <p>
              From the first meeting to the last toast. Discover tailoring that
              brings your look together.
            </p>
            <Link className={styles.navyButton} href="/shop?category=blazers">
              Discover the blazers <ArrowIcon width={17} />
            </Link>
            <Link className={styles.textLink} href="/about">
              Meet Luca Brasi International →
            </Link>
          </div>
        </section>
      )}
      <section className={styles.help}>
        <div>
          <p className={styles.kicker}>LET’S FIND YOUR FIT</p>
          <h2>A question before you choose?</h2>
          <p>
            For product guidance, sizing or an order update, speak with our
            team.
          </p>
        </div>
        <Link href="/contact">
          Get in touch <ArrowIcon width={18} />
        </Link>
      </section>
    </div>
  );
}
