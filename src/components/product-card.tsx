"use client";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/catalog";
import { ArrowIcon } from "@/components/icons";
import { discountPercent, inr } from "@/lib/money";
import styles from "./product-card.module.css";

export function ProductCard({ product }: { product: Product }) {
  const discount = discountPercent(product.mrp, product.price);
  const href = "/product/" + encodeURIComponent(product.slug) + (product.listingId ? `?listing=${product.listingId}` : "");
  return (
    <article className={styles.card} data-product-price={product.price}>
      <Link
        className={styles.image}
        href={href}
        aria-label={`View ${product.name}`}
      >
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width:600px) 50vw,(max-width:1000px) 33vw,25vw"
        />
        {product.demo ? <span className={styles.badge}>Sample product</span> : product.stockQuantity === 0 ? (
          <span className={styles.badge}>Sold out</span>
        ) : (
          product.badge && <span className={styles.badge}>{product.badge}</span>
        )}
        <span className={styles.view} aria-hidden="true">
          <ArrowIcon />
        </span>
      </Link>
      <div className={styles.info}>
        {product.storeName && <Link href={`/stores/${product.storeSlug}`}>Sold by {product.storeName}</Link>}
        <div className={styles.meta}>
          <span>{product.category}</span>
          {product.reviewCount > 0 && (
            <span className={styles.rating}>
              <span aria-hidden="true">★</span> {product.rating.toFixed(1)}{" "}
              <small>({product.reviewCount})</small>
            </span>
          )}
        </div>
        <Link href={href}>
          <h3>{product.name}</h3>
        </Link>
        <div className={styles.price}>
          <strong>{inr.format(product.price)}</strong>
          {product.mrp > product.price && (
            <>
              <s>{inr.format(product.mrp)}</s>
              <span>{discount}% off</span>
            </>
          )}
        </div>
        <div className={styles.variants}>
          <div aria-label="Available colours">
            {product.colours.slice(0, 4).map((colour) => (
              <span
                key={colour.name}
                title={colour.name}
                style={{ background: colour.hex }}
              />
            ))}
            {product.colours.length > 4 && (
              <small>+{product.colours.length - 4}</small>
            )}
          </div>
          <span>{product.sizes.length} sizes</span>
        </div>
        <Link className={styles.choose} href={href}>
          {product.stockQuantity === 0 ? "View details" : "Choose options"}
          <ArrowIcon width={16} height={16} />
        </Link>
      </div>
    </article>
  );
}
