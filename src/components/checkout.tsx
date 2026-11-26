"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ShieldIcon } from "@/components/icons";
import { getProduct, products } from "@/data/catalog";
import { clearCart, useCartItems } from "@/lib/cart-store";
import { inr } from "@/lib/money";
import {
  checkBackendHealth,
  getApiOrigin,
  IS_STRICT_BACKEND,
  shouldUseBackend,
  validateDealerCoupon,
  type CouponValidationResponse,
} from "@/lib/storefront-api";

type PaymentMethod = "upi" | "gpay" | "card";
type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};
type RazorpayCheckout = new (options: Record<string, unknown>) => { open: () => void };

declare global {
  interface Window { Razorpay?: RazorpayCheckout }
}

function loadRazorpayCheckout() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const source = "https://checkout.razorpay.com/v1/checkout.js";
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${source}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = source;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

export function Checkout() {
  const searchParams = useSearchParams();
  const cartItems = useCartItems();

  const buyNowSlug = searchParams.get("product");
  const lineItems = useMemo(() => {
    if (buyNowSlug) {
      const requested = getProduct(buyNowSlug) ?? products[0];
      const qty = Math.max(1, Number(searchParams.get("qty")) || 1);
      const size = searchParams.get("size") ?? requested.sizes[0];
      const colour = searchParams.get("colour") ?? requested.colours[0].name;
      return [
        {
          key: `${requested.slug}::${size}::${colour}`,
          slug: requested.slug,
          name: requested.name,
          image: requested.image,
          size,
          colour,
          quantity: qty,
          unitPrice: requested.price,
        },
      ];
    }
    if (cartItems.length > 0) return cartItems;
    const fallback = products[0];
    return [
      {
        key: `${fallback.slug}::default`,
        slug: fallback.slug,
        name: fallback.name,
        image: fallback.image,
        size: fallback.sizes[0],
        colour: fallback.colours[0].name,
        quantity: 1,
        unitPrice: fallback.price,
      },
    ];
  }, [buyNowSlug, cartItems, searchParams]);

  const [payment, setPayment] = useState<PaymentMethod>("upi");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationResponse | null>(null);
  const [couponNotice, setCouponNotice] = useState("");
  const [message, setMessage] = useState("");
  const [confirmedOrderCode, setConfirmedOrderCode] = useState("");
  const [paying, setPaying] = useState(false);
  const [backendUnavailable, setBackendUnavailable] = useState(false);

  const lineItemsSignature = useMemo(
    () => lineItems.map((i) => `${i.key}:${i.quantity}`).join("|"),
    [lineItems],
  );
  const idempotencyKeyRef = useRef<string>("");
  const lastSignatureRef = useRef<string>("");

  function getCheckoutIdempotencyKey(): string {
    if (!idempotencyKeyRef.current || lastSignatureRef.current !== lineItemsSignature) {
      lastSignatureRef.current = lineItemsSignature;
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `lbi-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    return idempotencyKeyRef.current;
  }

  useEffect(() => {
    if (!IS_STRICT_BACKEND) return;
    let active = true;
    void checkBackendHealth().then((healthy) => {
      if (active) setBackendUnavailable(!healthy);
    });
    return () => { active = false; };
  }, []);

  const subtotal = lineItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const couponDiscount = appliedCoupon?.valid ? appliedCoupon.discountAmountRupees : 0;
  const netSubtotal = Math.max(0, subtotal - couponDiscount);
  const delivery = netSubtotal >= 2999 ? 0 : 149;
  const grandTotal = netSubtotal + delivery;

  async function applyCoupon() {
    setCouponNotice("Checking dealer coupon...");
    const result = await validateDealerCoupon(couponInput, subtotal);
    if (result.valid) {
      setAppliedCoupon(result);
      setCouponNotice(result.message);
    } else {
      setAppliedCoupon(null);
      setCouponNotice(result.message);
    }
  }

  async function beginPayment(form: HTMLFormElement) {
    if (backendUnavailable && IS_STRICT_BACKEND) {
      setMessage("Checkout service is temporarily unavailable. Please refresh in a moment — no charge was made.");
      return;
    }
    setPaying(true);
    setMessage("");
    setConfirmedOrderCode("");
    const formData = new FormData(form);

    try {
      if (shouldUseBackend()) {
        const apiOrigin = getApiOrigin();
        const res = await fetch(`${apiOrigin}/api/v1/orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idempotencyKey: getCheckoutIdempotencyKey(),
            customerName: String(formData.get("name") ?? ""),
            customerEmail: String(formData.get("email") ?? ""),
            customerPhone: String(formData.get("phone") ?? ""),
            shippingAddress: String(formData.get("address") ?? ""),
            city: String(formData.get("city") ?? ""),
            state: String(formData.get("state") ?? ""),
            pincode: String(formData.get("pincode") ?? ""),
            paymentMethod: payment.toUpperCase(),
            couponCode: appliedCoupon?.valid ? appliedCoupon.code : null,
            items: lineItems.map((item) => ({
              productSlug: item.slug,
              size: item.size,
              colour: item.colour,
              quantity: item.quantity,
            })),
          }),
        });
        const order = (await res.json()) as {
          error?: string;
          orderCode?: string;
          paymentConfigured?: boolean;
          keyId?: string;
          razorpayOrderId?: string;
          amountPaise?: number;
          currency?: string;
          message?: string;
        };
        if (!res.ok) throw new Error(order.error ?? "Unable to create order.");

        if (!order.paymentConfigured || !order.keyId || !order.razorpayOrderId) {
          setConfirmedOrderCode(order.orderCode ?? "");
          setMessage(order.message ?? "Order logged in Spring Boot PostgreSQL database.");
          idempotencyKeyRef.current = "";
          if (!buyNowSlug) clearCart();
          setPaying(false);
          return;
        }

        const loaded = await loadRazorpayCheckout();
        const Razorpay = window.Razorpay;
        if (!loaded || !Razorpay) throw new Error("Secure payment gateway could not be loaded.");

        const checkout = new Razorpay({
          key: order.keyId,
          amount: order.amountPaise,
          currency: order.currency ?? "INR",
          name: "Luca Brasi International",
          description: `Order ${order.orderCode}`,
          order_id: order.razorpayOrderId,
          prefill: {
            name: String(formData.get("name") ?? ""),
            email: String(formData.get("email") ?? ""),
            contact: String(formData.get("phone") ?? ""),
          },
          config: {
            display: {
              preferences: { show_default_blocks: true },
              sequence: payment === "card" ? ["block.card", "block.upi"] : ["block.upi", "block.card"],
            },
          },
          theme: { color: "#07162f" },
          handler: async (response: RazorpaySuccess) => {
            const verification = await fetch(`${apiOrigin}/api/v1/payments/verify`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const result = (await verification.json()) as { verified?: boolean; orderCode?: string; message?: string };
            setConfirmedOrderCode(result.orderCode ?? order.orderCode ?? "");
            setMessage(result.message ?? (verification.ok ? "Payment verified." : "Payment could not be verified."));
            if (verification.ok) {
              idempotencyKeyRef.current = "";
              if (!buyNowSlug) clearCart();
            }
            setPaying(false);
          },
          modal: { ondismiss: () => setPaying(false) },
        });
        checkout.open();
        return;
      }

      if (IS_STRICT_BACKEND) {
        throw new Error("Order service is temporarily unavailable. Please try again shortly.");
      }

      // Local development fallback only when NEXT_PUBLIC_API_BASE_URL is not configured in dev mode
      const loaded = await loadRazorpayCheckout();
      const Razorpay = window.Razorpay;
      if (!loaded || !Razorpay) throw new Error("Secure checkout could not be loaded.");
      const first = lineItems[0];
      const orderResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug: first.slug, quantity: first.quantity, size: first.size, colour: first.colour }),
      });
      const order = (await orderResponse.json()) as {
        error?: string;
        keyId?: string;
        orderId?: string;
        amount?: number;
        currency?: string;
        checkoutToken?: string;
      };
      if (!orderResponse.ok || !order.keyId || !order.orderId || !order.checkoutToken) {
        throw new Error(order.error ?? "Connect Spring Boot backend or Razorpay credentials to complete live payment.");
      }

      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Luca Brasi International",
        description: first.name,
        order_id: order.orderId,
        prefill: {
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
          contact: String(formData.get("phone") ?? ""),
        },
        theme: { color: "#07162f" },
        handler: async (response: RazorpaySuccess) => {
          const verification = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...response, checkoutToken: order.checkoutToken }),
          });
          const result = (await verification.json()) as { message?: string };
          setMessage(result.message ?? (verification.ok ? "Payment verified." : "Payment could not be verified."));
          setPaying(false);
        },
        modal: { ondismiss: () => setPaying(false) },
      });
      checkout.open();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Payment could not be started.");
      setPaying(false);
    }
  }

  return (
    <section className="checkoutPage">
      <div className="checkoutHeader">
        <div>
          <span className="eyebrow">Secure Advance Checkout</span>
          <h1>Complete your order.</h1>
        </div>
        <div className="secureLabel"><ShieldIcon /> PCI-secured provider checkout</div>
      </div>

      <div className="checkoutGrid">
        <form
          className="checkoutForm"
          onSubmit={(event) => { event.preventDefault(); void beginPayment(event.currentTarget); }}
        >
          <section>
            <div className="checkoutStep"><span>1</span><h2>Contact &amp; Pan-India delivery</h2></div>
            <div className="fieldGrid">
              <label>Full name<input name="name" required autoComplete="name" /></label>
              <label>Mobile number<input name="phone" required type="tel" autoComplete="tel" placeholder="+91" /></label>
              <label className="fullField">Email address<input name="email" required type="email" autoComplete="email" /></label>
              <label className="fullField">Delivery address<textarea name="address" required rows={3} autoComplete="street-address" /></label>
              <label>City<input name="city" required autoComplete="address-level2" /></label>
              <label>State<input name="state" required autoComplete="address-level1" placeholder="e.g. Haryana" /></label>
              <label>PIN code<input name="pincode" required inputMode="numeric" pattern="[1-9][0-9]{5}" autoComplete="postal-code" placeholder="6-digit PIN" /></label>
            </div>
          </section>

          <section>
            <div className="checkoutStep"><span>2</span><h2>Advance online payment</h2></div>
            <div className="paymentMethods">
              <button type="button" className={payment === "upi" ? "active" : ""} onClick={() => setPayment("upi")}><strong>UPI / QR Code</strong><small>Scan &amp; pay via any UPI app</small></button>
              <button type="button" className={payment === "gpay" ? "active" : ""} onClick={() => setPayment("gpay")}><strong>Google Pay</strong><small>One-tap mobile UPI</small></button>
              <button type="button" className={payment === "card" ? "active" : ""} onClick={() => setPayment("card")}><strong>Debit / Credit Card</strong><small>Visa, Mastercard &amp; RuPay</small></button>
            </div>
            <div className="paymentPreview">
              {payment === "upi" && <><div className="qrPlaceholder"><span>LB</span></div><p>A dynamic Razorpay UPI QR code opens securely at confirmation and expires after the payment window.</p></>}
              {payment === "gpay" && <p>Google Pay UPI intent opens directly through Razorpay Checkout on supported devices.</p>}
              {payment === "card" && <p>Debit and Credit Card details are entered inside PCI-DSS Razorpay hosted fields—never touching Luca Brasi servers.</p>}
            </div>
          </section>

          {backendUnavailable && IS_STRICT_BACKEND && (
            <div className="checkoutNotice" role="alert">
              <p>Live checkout service is temporarily unavailable. Checkout is paused to protect pricing and payment integrity. Please retry shortly.</p>
            </div>
          )}

          {message && (
            <div className="checkoutNotice" role="status">
              <p>{message}</p>
              {confirmedOrderCode && (
                <Link className="textLink" href={`/track-order?orderCode=${encodeURIComponent(confirmedOrderCode)}`}>
                  Track order {confirmedOrderCode} →
                </Link>
              )}
            </div>
          )}

          <button className="primaryButton checkoutButton" type="submit" disabled={paying || (backendUnavailable && IS_STRICT_BACKEND)}>
            {paying ? "Opening secure payment..." : backendUnavailable && IS_STRICT_BACKEND ? "Checkout temporarily unavailable" : `Pay ${inr.format(grandTotal)} securely`}
          </button>
        </form>

        <aside className="orderSummary">
          <h2>Order Summary ({lineItems.reduce((s, i) => s + i.quantity, 0)} items)</h2>
          <div className="summaryList">
            {lineItems.map((item) => (
              <div className="summaryProduct" key={item.key}>
                <div><Image src={item.image} alt={item.name} fill sizes="112px" /></div>
                <span>
                  <strong>{item.name}</strong>
                  <small>{item.colour} · Size {item.size} · Qty {item.quantity}</small>
                  <em>{inr.format(item.unitPrice * item.quantity)}</em>
                </span>
              </div>
            ))}
          </div>

          <label className="couponField">
            Dealer discount coupon
            <div>
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="e.g. LBI-DEALER-01"
              />
              <button type="button" onClick={() => { void applyCoupon(); }}>Apply</button>
            </div>
          </label>
          {couponNotice && <p className="couponStatus">{couponNotice}</p>}
          {appliedCoupon?.valid && (
            <button
              type="button"
              className="couponRemoveBtn"
              onClick={() => { setAppliedCoupon(null); setCouponInput(""); setCouponNotice("Coupon removed."); }}
            >
              Remove {appliedCoupon.code} ({appliedCoupon.discountPercent}% off)
            </button>
          )}

          <dl>
            <div><dt>Subtotal</dt><dd>{inr.format(subtotal)}</dd></div>
            {couponDiscount > 0 && (
              <div><dt>Dealer Coupon ({appliedCoupon?.code})</dt><dd>−{inr.format(couponDiscount)}</dd></div>
            )}
            <div><dt>Pan-India Delivery</dt><dd>{delivery ? inr.format(delivery) : "Complimentary"}</dd></div>
            <div className="summaryTotal"><dt>Grand Total</dt><dd>{inr.format(grandTotal)}</dd></div>
          </dl>
          <p>Prices include applicable taxes. Orders are confirmed via verified Spring Boot payment webhooks.</p>
        </aside>
      </div>
    </section>
  );
}
