"use client";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ShieldIcon } from "@/components/icons";
import type { Product } from "@/data/catalog";
import { clearCart, useCartItems } from "@/lib/cart-store";
import { inr } from "@/lib/money";
import {
  fetchProductDetail,
  getApiOrigin,
  validateDealerCoupon,
  type CouponValidationResponse,
} from "@/lib/storefront-api";
import styles from "./checkout.module.css";
import { customerRequest, type CustomerProfile } from "@/lib/customer-api";
import { fetchListingProduct } from "@/lib/store-catalog";

type ProviderResult = {
  razorpay_payment_id: string;
  razorpay_signature: string;
};
type CreatedOrder = {
  inventoryState?: string;
  reservationExpiresAt?: string;
  error?: string;
  orderCode?: string;
  paymentConfigured?: boolean;
  paymentStatus?: string;
  keyId?: string;
  razorpayOrderId?: string;
  amountPaise?: number;
  currency?: string;
};
type RazorpayCheckout = new (options: Record<string, unknown>) => {
  open: () => void;
  on?: (event: string, handler: () => void) => void;
};
declare global {
  interface Window {
    Razorpay?: RazorpayCheckout;
  }
}
let sdkPromise: Promise<boolean> | null = null;
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve(true);
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise<boolean>((resolve) => {
    const script = document.createElement("script");
    const finish = (ok: boolean) => {
      clearTimeout(timer);
      if (!ok) {
        sdkPromise = null;
        script.remove();
      }
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), 15000);
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => finish(Boolean(window.Razorpay));
    script.onerror = () => finish(false);
    document.head.append(script);
  });
  return sdkPromise;
}

export function Checkout() {
  const params = useSearchParams();
  const cart = useCartItems();
  const buyNow = params.get("product");
  const checkoutReferences = JSON.stringify(buyNow ? [{ slug: buyNow, listingId: params.get("listing") ? Number(params.get("listing")) : undefined }]
    : cart.map(item => ({ slug: item.slug, listingId: item.listingId })));
  const [catalog, setCatalog] = useState<Product[] | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [policy, setPolicy] = useState({
    freeDeliveryThreshold: 2999,
    flatDeliveryFee: 149,
  });
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<CouponValidationResponse | null>(null);
  const [couponSubtotal, setCouponSubtotal] = useState<number | null>(null);
  const [couponNotice, setCouponNotice] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [orderCode, setOrderCode] = useState("");
  const [paid, setPaid] = useState(false);
  const [needsStockReview, setNeedsStockReview] = useState(false);
  const [paying, setPaying] = useState(false);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const attempt = useRef({ signature: "", key: "" });
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [currentProducts, response, profile] = await Promise.all([
          Promise.all((JSON.parse(checkoutReferences) as { slug: string; listingId?: number }[]).map(async ref => {
            if (ref.listingId !== undefined && (!Number.isSafeInteger(ref.listingId) || ref.listingId < 1)) throw new Error("Invalid listing");
            const product = ref.listingId ? await fetchListingProduct(ref.listingId) : (await fetchProductDetail(ref.slug)).product;
            if (!product || product.slug !== ref.slug) throw new Error("Product unavailable");
            return product;
          })),
          fetch(`${getApiOrigin()}/api/v1/store/config`, { cache: "no-store" }),
          customerRequest<CustomerProfile>("/me").catch(() => null),
        ]);
        if (!response.ok)
          throw new Error("Checkout unavailable");
        const settings = (await response.json()) as typeof policy;
        if (
          ![settings.freeDeliveryThreshold, settings.flatDeliveryFee].every(
            (value) => Number.isInteger(value) && value >= 0,
          )
        )
          throw new Error("Delivery unavailable");
        if (active) {
          setCustomer(profile);
          setCatalog(currentProducts);
          setPolicy(settings);
        }
      } catch {
        if (active) {
          setUnavailable(true);
          setCatalog([]);
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [checkoutReferences]);
  const items = useMemo(() => {
    if (!catalog) return [];
    if (buyNow) {
      const product = catalog.find((item) => item.slug === buyNow);
      if (!product) return [];
      return [
        {
          key: product.slug,
          listingId: product.listingId,
          variantId: product.variants?.find(variant => variant.size === (params.get("size") ?? product.sizes[0]) && variant.colour === (params.get("colour") ?? product.colours[0]?.name))?.id,
          storeId: product.storeId ?? 1,
          storeName: product.storeName ?? "Luca Brasi International",
          slug: product.slug,
          name: product.name,
          image: product.image,
          size: params.get("size") ?? product.sizes[0],
          colour: params.get("colour") ?? product.colours[0].name,
          quantity: Math.min(
            20,
            Math.max(1, Math.floor(Number(params.get("qty")) || 1)),
          ),
          unitPrice: product.price,
        },
      ];
    }
    return cart.map((item) => {
      const product = catalog.find((product) => product.slug === item.slug && product.listingId === item.listingId);
      return {
        ...item,
        name: product?.name ?? item.name,
        unitPrice: product?.price ?? item.unitPrice,
        image: product?.image ?? item.image,
      };
    });
  }, [buyNow, cart, catalog, params]);
  const invalid = new Set(items.map(item => item.storeId ?? 1)).size > 1 || items.some((item) => {
    const product = catalog?.find((product) => product.slug === item.slug && product.listingId === item.listingId);
    return (
      !product ||
      product.demo ||
      (product.variants !== undefined && !product.variants.some(variant => variant.size === item.size && variant.colour === item.colour && variant.available >= item.quantity && (!item.variantId || item.variantId === variant.id))) ||
      !product.sizes.includes(item.size) ||
      !product.colours.some((c) => c.name === item.colour) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 20
    );
  });
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );
  const appliedCoupon =
    coupon?.valid && couponSubtotal === subtotal ? coupon : null;
  const discount = appliedCoupon ? appliedCoupon.discountAmountRupees : 0;
  const delivery =
    subtotal - discount >= policy.freeDeliveryThreshold
      ? 0
      : policy.flatDeliveryFee;
  const total = subtotal - discount + delivery;
  async function applyCoupon() {
    setCouponBusy(true);
    try {
      const result = await validateDealerCoupon(couponInput, subtotal);
      setCoupon(result.valid ? result : null);
      setCouponSubtotal(subtotal);
      setCouponNotice(result.message);
    } catch {
      setCouponNotice("We could not check this code. Please try again.");
    } finally {
      setCouponBusy(false);
    }
  }
  async function pay(form: HTMLFormElement) {
    if (paying || invalid || unavailable || !items.length) return;
    setPaying(true);
    setMessage("");
    setOrderCode("");
    const contact = new FormData(form);
    const payload = {
      customerName: String(contact.get("name")),
      customerEmail: String(contact.get("email")),
      customerPhone: String(contact.get("phone")),
      shippingAddress: String(contact.get("address")),
      city: String(contact.get("city")),
      state: String(contact.get("state")),
      pincode: String(contact.get("pincode")),
      paymentMethod: "ONLINE",
      couponCode: appliedCoupon?.code ?? null,
      items: items.map((item) => ({
        productSlug: item.slug,
        listingId: item.listingId,
        variantId: item.variantId,
        size: item.size,
        colour: item.colour,
        quantity: item.quantity,
      })),
    };
    // Retry the same request with the same key; changed contact, cart or coupon starts a new attempt.
    const signature = JSON.stringify(payload);
    if (attempt.current.signature !== signature)
      attempt.current = { signature, key: crypto.randomUUID() };
    try {
      const orderPayload = { ...payload, idempotencyKey: attempt.current.key };
      let order: CreatedOrder;
      if (customer)
        order = await customerRequest<CreatedOrder>("/orders", orderPayload);
      else {
        const response = await fetch(`${getApiOrigin()}/api/v1/orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(orderPayload),
        });
        order = (await response.json()) as CreatedOrder;
        if (!response.ok)
          throw new Error(
            order.error ?? "We could not start checkout. Please try again.",
          );
      }
      if (order.paymentStatus === "PAID") {
        setNeedsStockReview(order.inventoryState === "RECOVERY_REQUIRED");
        setOrderCode(order.orderCode ?? "");
        setPaid(true);
        if (!buyNow) clearCart();
        setPaying(false);
        return;
      }
      if (!order.paymentConfigured || !order.keyId || !order.razorpayOrderId) {
        setOrderCode(order.orderCode ?? "");
        throw new Error(
          "Your order is saved, but payment is unavailable. Your items are still in your bag.",
        );
      }
      if (order.amountPaise !== total * 100)
        throw new Error(
          "Your order total has changed. Refresh checkout to review the latest price before paying.",
        );
      if (!(await loadCheckout()) || !window.Razorpay)
        throw new Error("Secure payment could not load. Please try again.");
      let verifying = false;
      const checkout = new window.Razorpay({
        key: order.keyId,
        order_id: order.razorpayOrderId,
        amount: order.amountPaise,
        currency: order.currency ?? "INR",
        name: "Luca Brasi International",
        description: `Order ${order.orderCode}`,
        prefill: {
          name: payload.customerName,
          email: payload.customerEmail,
          contact: payload.customerPhone,
        },
        theme: { color: "#142d50" },
        handler: async (result: ProviderResult) => {
          if (verifying) return;
          verifying = true;
          setOrderCode(order.orderCode ?? "");
          try {
            const verified = await fetch(
              `${getApiOrigin()}/api/v1/payments/verify`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpayOrderId: order.razorpayOrderId,
                  razorpayPaymentId: result.razorpay_payment_id,
                  razorpaySignature: result.razorpay_signature,
                }),
              },
            );
            const data = (await verified.json()) as {
              verified?: boolean;
              inventoryState?: string;
              orderCode?: string;
            };
            if (verified.ok && data.verified === true) {
              setNeedsStockReview(data.inventoryState === "RECOVERY_REQUIRED");
              setOrderCode(data.orderCode ?? order.orderCode ?? "");
              setPaid(true);
              if (!buyNow) clearCart();
              attempt.current = { signature: "", key: "" };
            } else
              setMessage(
                "Payment is not confirmed yet. Check your order status before trying another payment.",
              );
          } catch {
            setMessage(
              "We could not confirm your payment. Check your order status before trying another payment.",
            );
          } finally {
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            if (!verifying) setPaying(false);
          },
        },
      });
      checkout.on?.("payment.failed", () => {
        if (!verifying) {
          setMessage(
            "Payment was not completed. You can check your order status before retrying.",
          );
          setOrderCode(order.orderCode ?? "");
          setPaying(false);
        }
      });
      checkout.open();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Payment could not be started.",
      );
      setPaying(false);
    }
  }
  if (!catalog)
    return (
      <section className={styles.page}>
        <div className={styles.container} role="status">
          Preparing your checkout…
        </div>
      </section>
    );
  if (paid)
    return (
      <section className={styles.page}>
        <div className={`${styles.card} ${styles.empty}`}>
          <ShieldIcon />
          <h1>{needsStockReview ? "Payment received — stock review pending" : "Payment confirmed"}</h1>
          <p>
            Thank you. Your order reference is <strong>{orderCode}</strong>.
          </p>
          <Link
            href={`/track-order?orderCode=${encodeURIComponent(orderCode)}`}
          >
            Track your order →
          </Link>
        </div>
      </section>
    );
  if (!items.length)
    return (
      <section className={styles.page}>
        <div className={`${styles.card} ${styles.empty}`}>
          <h1>
            {unavailable
              ? "Checkout is temporarily unavailable"
              : buyNow
                ? "This item is unavailable"
                : "Your bag is empty"}
          </h1>
          <p>
            {unavailable
              ? "We could not load the latest products. Please try again shortly."
              : "Browse the collection to choose your next piece."}
          </p>
          <Link href="/">Explore the collection →</Link>
        </div>
      </section>
    );
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <section className={styles.page}>
      <div className={styles.container}>
        <Link className={styles.back} href="/">
          ← Continue shopping
        </Link>
        <header className={styles.header}>
          <div>
            <h1>Checkout</h1>
            <p>A few details, then secure payment. You’re almost there.</p>
          </div>
          <span className={styles.secure}>
            <ShieldIcon /> Secure checkout with Razorpay
          </span>
        </header>
        <div className={styles.grid}>
          <form
            id="checkout-details"
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              void pay(event.currentTarget);
            }}
          >
            <section className={styles.card}>
              <p className={styles.hint}>
                {customer ? (
                  <>
                    Signed in as <strong>{customer.email}</strong>. This order
                    will appear in <Link href="/account">your account</Link>.
                  </>
                ) : (
                  <>
                    Already a customer?{" "}
                    <Link
                      href={`/account?next=${encodeURIComponent("/checkout?" + params.toString())}`}
                    >
                      Sign in or create an account
                    </Link>{" "}
                    to keep your orders together. You can also continue as a
                    guest.
                  </>
                )}
              </p>
              <div className={styles.step}>
                <span>1</span>
                <div>
                  <h2>Contact &amp; delivery</h2>
                  <p>Where should we send your order?</p>
                </div>
              </div>
              <div className={styles.fields}>
                <label>
                  Full name
                  <input
                    name="name"
                    key={customer?.id ?? "guest-name"}
                    defaultValue={customer?.fullName ?? ""}
                    required
                    maxLength={150}
                    autoComplete="name"
                    placeholder="Your full name"
                  />
                </label>
                <label>
                  Mobile number
                  <input
                    name="phone"
                    key={customer?.id ?? "guest-phone"}
                    defaultValue={customer?.phone ?? ""}
                    required
                    type="tel"
                    minLength={10}
                    maxLength={20}
                    autoComplete="tel"
                    placeholder="e.g. 98765 43210"
                  />
                </label>
                <label className={styles.wide}>
                  Email address
                  <input
                    name="email"
                    key={customer?.email ?? "guest-email"}
                    defaultValue={customer?.email ?? ""}
                    readOnly={Boolean(customer)}
                    required
                    type="email"
                    maxLength={180}
                    autoComplete="email"
                    placeholder="you@example.com"
                  />
                </label>
                <label className={styles.wide}>
                  Street address
                  <textarea
                    name="address"
                    key={customer?.id ?? "guest-address"}
                    defaultValue={[customer?.address, customer?.landmark ? "Near " + customer.landmark : null].filter(Boolean).join(", ").slice(0, 500)}
                    required
                    minLength={5}
                    maxLength={500}
                    rows={2}
                    autoComplete="street-address"
                    placeholder="House / flat number, building and street"
                  />
                </label>
                <label>
                  City
                  <input
                    name="city"
                    key={customer?.id ?? "guest-city"}
                    defaultValue={customer?.city ?? ""}
                    required
                    maxLength={100}
                    autoComplete="address-level2"
                    placeholder="Your city"
                  />
                </label>
                <label>
                  State
                  <input
                    name="state"
                    key={customer?.id ?? "guest-state"}
                    defaultValue={customer?.state ?? ""}
                    required
                    maxLength={100}
                    autoComplete="address-level1"
                    placeholder="Your state"
                  />
                </label>
                <label>
                  PIN code
                  <input
                    name="pincode"
                    key={customer?.id ?? "guest-pincode"}
                    defaultValue={customer?.pincode ?? ""}
                    required
                    inputMode="numeric"
                    pattern="[1-9][0-9]{5}"
                    maxLength={6}
                    autoComplete="postal-code"
                    placeholder="6-digit PIN"
                  />
                </label>
              </div>
              <p className={styles.hint}>
                Your contact details are used for order updates and delivery.
              </p>
            </section>
            <section className={styles.card}>
              <div className={styles.step}>
                <span>2</span>
                <div>
                  <h2>Payment</h2>
                  <p>Choose your payment method in the next step.</p>
                </div>
              </div>
              <div className={styles.paymentInfo}>
                <ShieldIcon />
                <div>
                  <strong>Pay securely with Razorpay</strong>
                  <p>
                    Continue to choose from the UPI apps, cards and other
                    methods available for your payment. Card details are entered
                    in Razorpay checkout.
                  </p>
                </div>
              </div>
              <div
                className={styles.methods}
                aria-label="Hosted payment options"
              >
                <span>UPI apps</span>
                <span>Debit &amp; credit cards</span>
                <span>Razorpay checkout</span>
              </div>
            </section>
            {(invalid || unavailable) && (
              <div className={styles.notice} role="alert">
                Some items or checkout services are unavailable. Please return
                to the shop and review your selection.
              </div>
            )}
            {message && (
              <div className={styles.notice} role="status" aria-live="polite">
                <p>{message}</p>
                {orderCode && (
                  <Link
                    href={`/track-order?orderCode=${encodeURIComponent(orderCode)}`}
                  >
                    Check order {orderCode} →
                  </Link>
                )}
              </div>
            )}
          </form>
          <aside className={styles.summary} aria-label="Order summary">
            <div className={styles.summaryHeader}>
              <h2>Your order</h2>
              <span>
                {count} {count === 1 ? "item" : "items"}
              </span>
            </div>
            {items.map((item) => (
              <div className={styles.product} key={item.key}>
                <div className={styles.image}>
                  <Image src={item.image} alt={item.name} fill sizes="76px" />
                </div>
                <div>
                  <strong>{item.name}</strong>
                  <small>
                    {item.colour} · Size {item.size} · Qty {item.quantity}
                  </small>
                  <em>{inr.format(item.unitPrice * item.quantity)}</em>
                </div>
              </div>
            ))}
            <div className={styles.coupon}>
              <label htmlFor="checkout-coupon">Have a dealer coupon?</label>
              <div className={styles.couponRow}>
                <input
                  id="checkout-coupon"
                  value={couponInput}
                  maxLength={40}
                  placeholder="Enter coupon code"
                  onChange={(event) =>
                    setCouponInput(event.target.value.toUpperCase())
                  }
                />
                <button
                  type="button"
                  disabled={couponBusy || paying || !couponInput.trim()}
                  onClick={() => void applyCoupon()}
                >
                  {couponBusy ? "Checking…" : "Apply"}
                </button>
              </div>
              {couponNotice && (
                <p role="status">
                  {coupon?.valid && !appliedCoupon
                    ? "Your bag changed. Apply the coupon again to update your savings."
                    : couponNotice}
                </p>
              )}
              {coupon?.valid && (
                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => {
                    setCoupon(null);
                    setCouponInput("");
                    setCouponNotice("Coupon removed.");
                  }}
                >
                  Remove {coupon.code}
                </button>
              )}
            </div>
            <dl className={styles.totals}>
              <div>
                <dt>Subtotal</dt>
                <dd>{inr.format(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div>
                  <dt>Coupon savings</dt>
                  <dd>−{inr.format(discount)}</dd>
                </div>
              )}
              <div>
                <dt>Delivery</dt>
                <dd>{delivery ? inr.format(delivery) : "Free"}</dd>
              </div>
              <div className={styles.total}>
                <dt>Total</dt>
                <dd>{inr.format(total)}</dd>
              </div>
            </dl>
            <button
              className={styles.pay}
              form="checkout-details"
              type="submit"
              disabled={paying || unavailable || invalid}
            >
              {paying
                ? "Confirming your payment…"
                : `Continue to pay ${inr.format(total)} →`}
            </button>
            <p className={styles.fine}>
              Prices include applicable taxes.
              <br />
              Your payment is confirmed securely before fulfillment.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
