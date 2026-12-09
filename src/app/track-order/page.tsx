"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { inr } from "@/lib/money";
import { trackStoreOrder, type OrderTrackingResult } from "@/lib/storefront-api";

function TrackOrderContent() {
  const params = useSearchParams();
  const [orderCode, setOrderCode] = useState(params.get("orderCode") ?? "");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<OrderTrackingResult | null>(null);

  async function handleTrack(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await trackStoreOrder(orderCode, contact);
    setLoading(false);
    if (response.ok && response.data) {
      setResult(response.data);
    } else {
      setResult(null);
      setError(response.error ?? "Order not found.");
    }
  }

  return (
    <section className="policyShell">
      <div className="policyHead">
        <span className="eyebrow">Pan-India Shipment Tracking</span>
        <h1>Track Your Luca Brasi Order</h1>
        <p>Enter your Luca Brasi order code (e.g. <code>LBI-2026-XXXXXX</code>) and the phone number or email used at checkout.</p>
      </div>

      <form className="trackForm" onSubmit={(e) => { void handleTrack(e); }}>
        <label>
          Order Code
          <input required value={orderCode} onChange={(e) => setOrderCode(e.target.value.toUpperCase())} placeholder="LBI-2026-XXXXXX" />
        </label>
        <label>
          Phone Number or Email
          <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Mobile number or email" required />
        </label>
        <button type="submit" className="primaryButton" disabled={loading}>
          {loading ? "Checking status..." : "Track Order →"}
        </button>
      </form>

      {error && <p className="deliveryError" role="alert" style={{ marginTop: 16 }}>{error}</p>}

      {result && (
        <div className="trackResultCard">
          <div className="trackSummaryTop">
            <div>
              <span className="eyebrow">Order {result.orderCode}</span>
              <h2>{result.customerName} · {result.city} ({result.pincode})</h2>
            </div>
            <div className="trackBadges">
              <span>Payment: <strong>{result.paymentStatus}</strong></span>
              <span>Status: <strong>{result.fulfillmentStatus}</strong></span>
              <span>Total: <strong>{inr.format(result.totalRupees)}</strong></span>
            </div>
          </div>

          {result.courierName && (
            <p className="trackCourier">
              Courier: <strong>{result.courierName}</strong>
              {result.trackingNumber && <> · AWB: <code>{result.trackingNumber}</code></>}
              {result.trackingUrl && <> · <a href={result.trackingUrl} target="_blank" rel="noopener noreferrer">Open Courier Tracking ↗</a></>}
            </p>
          )}

          <ol className="trackTimeline">
            {result.milestones.map((step) => (
              <li key={step.number} className={step.completed ? "done" : ""}>
                <span>{step.completed ? "✓" : step.number}</span>
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      <p className="policyFootnote">
        Need help with a shipment? <Link href="/contact">Contact Luca Brasi Customer Care</Link> or email{" "}
        <a href="mailto:lucabrasiinternational@gmail.com">lucabrasiinternational@gmail.com</a>.
      </p>
    </section>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="pageLoading">Loading order tracker...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
