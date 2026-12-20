"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Product, ProductReview } from "@/data/catalog";
import { galleryAngles, getRelatedProducts, seedReviewsBySlug } from "@/data/catalog";
import { ArrowIcon, ShieldIcon, TruckIcon } from "@/components/icons";
import { DeliveryChecker } from "@/components/delivery-checker";
import { ProductCard } from "@/components/product-card";
import { ProductReviews } from "@/components/product-reviews";
import { ShareYourStyle } from "@/components/share-your-style";
import { SizeGuideModal } from "@/components/size-guide-modal";
import { addToCart, openCartDrawer } from "@/lib/cart-store";
import { fetchListingDetail } from "@/lib/store-catalog";
import { discountPercent, inr } from "@/lib/money";
import { fetchProductDetail } from "@/lib/storefront-api";

export function ProductDetail({
  product: initialProduct,
  initialReviews,
  initialRelated,
}: {
  product: Product;
  initialReviews?: ProductReview[];
  initialRelated?: Product[];
}) {
  const [product, setProduct] = useState<Product>(initialProduct);
  const [reviews, setReviews] = useState<ProductReview[]>(initialReviews ?? seedReviewsBySlug[initialProduct.slug] ?? []);
  const [related, setRelated] = useState<Product[]>(initialRelated ?? getRelatedProducts(initialProduct.slug));
  const [activeSlide, setActiveSlide] = useState(0);
  const firstStockedVariant = initialProduct.variants?.find(variant => variant.available > 0);
  const [size, setSize] = useState(firstStockedVariant?.size ?? initialProduct.sizes[0] ?? "");
  const [colour, setColour] = useState(firstStockedVariant?.colour ?? initialProduct.colours[0]?.name ?? "");
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const request = initialProduct.listingId ? fetchListingDetail(initialProduct.listingId) : fetchProductDetail(initialProduct.slug);
    void request.then((data) => {
      if (!active || !data.product) return;
      setProduct(data.product);
      if (data.reviews.length) setReviews(data.reviews);
      if (data.related.length) setRelated(data.related);
    }).catch(() => { if (active) setNotice("Availability could not refresh. Checkout will verify current stock."); });
    return () => { active = false; };
  }, [initialProduct.slug, initialProduct.listingId]);

  const selectedVariant = product.variants?.find(variant => variant.size === size && variant.colour === colour);
  const canPurchase = !product.demo && product.inventoryStatus !== "UNASSIGNED" && (product.variants === undefined ? product.stockQuantity !== 0 : Boolean(selectedVariant && selectedVariant.available >= quantity));

  const gallery = product.gallery?.length ? product.gallery : Array(5).fill(product.image);
  const hasVideo = Boolean(product.videoUrl);
  const totalSlides = gallery.length + (hasVideo ? 1 : 0);
  const isVideoSlide = hasVideo && activeSlide === gallery.length;
  const angle = galleryAngles[activeSlide % galleryAngles.length];
  const discount = discountPercent(product.mrp, product.price);
  const hasDistinctGallery = new Set(gallery).size > 1;

  const checkoutHref = useMemo(
    () =>
      `/checkout?product=${encodeURIComponent(product.slug)}&size=${encodeURIComponent(size)}&colour=${encodeURIComponent(colour)}&qty=${quantity}${product.listingId ? `&listing=${product.listingId}` : ""}`,
    [colour, product.slug, product.listingId, quantity, size],
  );

  function handleAddToBag() {
    if (!canPurchase) return;
    if (!addToCart(product, size, colour, quantity)) {
      if (!window.confirm("Your bag contains products from another store. Replace it with this store’s products?")) return;
      addToCart(product, size, colour, quantity, true);
    }
    openCartDrawer();
  }

  async function share(channel: "whatsapp" | "facebook" | "copy" | "native") {
    const url = window.location.href;
    const text = `Discover ${product.name} by Luca Brasi International — Now ${inr.format(product.price)} (${discount}% off MRP ${inr.format(product.mrp)})`;
    if (channel === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, "_blank", "noopener,noreferrer,width=720,height=620");
      return;
    }
    if (channel === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer,width=720,height=620");
      return;
    }
    if (channel === "native" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: `${product.name} | Luca Brasi International`, text, url });
        return;
      } catch {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} — ${url}`);
      setNotice("Branded product link copied to clipboard.");
    } catch {
      setNotice("Share this URL: " + url);
    }
  }

  return (
    <section className="productDetailShell">
      <div className="productBreadcrumb">
        <Link href="/shop">Shop</Link><span>/</span><Link href={`/shop?category=${encodeURIComponent(product.categorySlug??product.category)}`}>{product.category}</Link><span>/</span><strong>{product.name}</strong>
      </div>

      <div className="productDetailGrid">
        <div className="gallery">
          <div className="galleryThumbs" aria-label="Product gallery">
            {gallery.slice(0, 5).map((imgUrl, index) => (
              <button
                type="button"
                className={activeSlide === index ? "active" : ""}
                onClick={() => setActiveSlide(index)}
                aria-label={`Show image ${index + 1}`}
                aria-pressed={activeSlide === index}
                key={`${imgUrl}-${index}`}
              >
                <Image src={imgUrl} alt="" fill sizes="96px" />
              </button>
            ))}
            {hasVideo && (
              <button
                type="button"
                className={isVideoSlide ? "active videoThumb" : "videoThumb"}
                onClick={() => setActiveSlide(gallery.length)}
                aria-label="Play product video"
              >
                ▶ Video
              </button>
            )}
          </div>
          <div className="galleryMain">
            {isVideoSlide && product.videoUrl ? (
              <video src={product.videoUrl} controls autoPlay muted playsInline className="galleryVideo" />
            ) : (
              <Image
                src={gallery[activeSlide] ?? product.image}
                alt={`${product.name} — ${angle.label}`}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 55vw"
                style={
                  hasDistinctGallery
                    ? undefined
                    : {
                        objectPosition: angle.position,
                        transform: `scale(${angle.scale})`,
                      }
                }
              />
            )}
            <span className="galleryCounter">0{activeSlide + 1} / 0{totalSlides}</span>
            <span className="galleryLabel">{isVideoSlide ? "Product video" : angle.label}</span>
          </div>
        </div>

        <div className="productPurchase">
          <span className="eyebrow">{product.category} · {product.badge}</span>
          <h1>{product.name}</h1>
          {product.demo && <p role="status">Sample product with synthetic inventory. This item is for browsing only.</p>}
          {product.storeName && <p>Sold by <Link href={`/stores/${product.storeSlug}`}>{product.storeName}</Link></p>}
          <a className="detailRating" href="#reviews">
            ★ {product.rating} <span>({reviews.length} customer reviews)</span>
          </a>
          <p className="detailDescription">{product.description}</p>

          <div className="detailPricing">
            <strong>{inr.format(product.price)}</strong>
            <s>{inr.format(product.mrp)}</s>
            <span>{discount}% off</span>
          </div>
          <div className="detailOffer"><span>◆</span>{product.offer} · You save {inr.format(product.mrp - product.price)}</div>

          <fieldset className="choiceGroup">
            <legend>Colour <strong>{colour}</strong></legend>
            <div className="colourChoices">
              {product.colours.map((item) => (
                <button
                  type="button"
                  className={colour === item.name ? "active" : ""}
                  onClick={() => setColour(item.name)}
                  aria-label={item.name}
                  aria-pressed={colour === item.name}
                  key={item.name}
                >
                  <span style={{ backgroundColor: item.hex }} />
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="choiceGroup">
            <legend>
              Size{" "}
              <button type="button" onClick={() => setSizeGuideOpen(true)}>
                Size chart &amp; fit guide
              </button>
            </legend>
            <div className="sizeChoices">
              {product.sizes.map((item) => (
                <button
                  type="button"
                  className={size === item ? "active" : ""}
                  onClick={() => setSize(item)}
                  disabled={Boolean(product.variants) && !product.variants?.some(variant => variant.size === item && variant.colour === colour && variant.available > 0)}
                  aria-pressed={size === item}
                  key={item}
                >
                  {item}
                </button>
              ))}
            </div>
          </fieldset>

          {notice && <p className="inlineNotice" role="status">{notice}</p>}

          <div className="purchaseActions purchaseActionsDual">
            <div className="quantityControl" aria-label="Quantity">
              <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Decrease quantity">−</button>
              <span>{quantity}</span>
              <button type="button" onClick={() => setQuantity((value) => Math.min(10, value + 1))} aria-label="Increase quantity">+</button>
            </div>
            <button type="button" className="secondaryOutlineBtn addToBagBtn" onClick={handleAddToBag} disabled={!canPurchase}>
              Add to Bag
            </button>
            {canPurchase ? <Link className="primaryButton purchaseButton" href={checkoutHref}>
              Buy Now <ArrowIcon />
            </Link> : <button className="primaryButton purchaseButton" disabled>{product.demo ? "Sample only" : product.inventoryStatus === "UNASSIGNED" ? "Stock awaiting count" : "Out of stock"}</button>}
          </div>

          <div className="shareRow">
            <span>Share this piece</span>
            <button onClick={() => { void share("whatsapp"); }} type="button">WhatsApp</button>
            <button onClick={() => { void share("facebook"); }} type="button">Facebook</button>
            <button onClick={() => { void share("copy"); }} type="button">Copy Link</button>
          </div>

          <div className="detailAssurances">
            <div><TruckIcon /><span><strong>Pan-India delivery</strong>Tracked from Yamuna Nagar</span></div>
            <div><ShieldIcon /><span><strong>Advance online payment</strong>UPI QR, GPay &amp; Cards</span></div>
          </div>

          <DeliveryChecker compact />

          {product.specifications && product.specifications.length > 0 && (
            <details open>
              <summary>Specifications</summary>
              <dl className="specList">
                {product.specifications.map((spec) => (
                  <div key={spec.label}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          <details>
            <summary>Material &amp; construction</summary>
            <p>{product.material}</p>
          </details>
          <details>
            <summary>Care instructions</summary>
            <p>{product.care}</p>
          </details>
        </div>
      </div>

      <ShareYourStyle primaryProduct={product} companionProducts={related} />

      <ProductReviews slug={product.slug} initialReviews={reviews} initialRating={product.rating} />

      {related.length > 0 && (
        <section className="relatedSection" aria-labelledby="related-heading">
          <div className="sectionHeading">
            <div>
              <span className="eyebrow">Recommended for you</span>
              <h2 id="related-heading">Related Luca Brasi Pieces</h2>
            </div>
            <Link className="textLink" href="/shop">Browse all categories →</Link>
          </div>
          <div className="productGrid">
            {related.map((item) => (
              <ProductCard product={item} key={item.id} />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal open={sizeGuideOpen} category={product.category} onClose={() => setSizeGuideOpen(false)} />
    </section>
  );
}
