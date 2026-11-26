import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Returns, Exchanges & Refunds Policy",
  description: "Return window, size exchange eligibility, and refund timelines for Luca Brasi International.",
};

export default function ReturnsPolicyPage() {
  return (
    <section className="policyShell">
      <div className="policyHead">
        <span className="eyebrow">Customer Assurance</span>
        <h1>Returns, Exchanges &amp; Refunds Policy</h1>
        <p>Clear, fair exchange and return standards for genuine leather footwear and menswear ordered from Luca Brasi International.</p>
      </div>

      <div className="policyBody">
        <article>
          <h2>1. Eligibility Window</h2>
          <p>Unworn, unwashed products in original condition with all tags, shoe dust bags, and intact brand packaging may be requested for size exchange or return within <strong>7 days of delivery</strong>.</p>
        </article>
        <article>
          <h2>2. Non-Returnable Hygiene Items</h2>
          <p>For hygiene and personal safety reasons, opened or tried <strong>Innerwear</strong> packs cannot be returned or exchanged unless received in a damaged or incorrect condition.</p>
        </article>
        <article>
          <h2>3. Footwear Inspection Guidelines</h2>
          <p>Please try leather footwear on a clean, carpeted indoor surface. Soles showing outdoor scuffing, creasing from extended wear, or missing original packaging are not eligible for return.</p>
        </article>
        <article>
          <h2>4. Damaged or Incorrect Parcels</h2>
          <p>If a parcel arrives visibly tampered or damaged, decline acceptance where possible or photograph the package immediately and contact us within 48 hours with your order code.</p>
        </article>
        <article>
          <h2>5. Refund Processing</h2>
          <p>Once returned merchandise clears quality inspection at our Yamuna Nagar warehouse, approved refunds are initiated to your original UPI/card payment method within <strong>5–7 business days</strong>.</p>
        </article>
      </div>

      <p className="policyFootnote">
        To request a size exchange or return, email{" "}
        <a href="mailto:lucabrasiinternational@gmail.com">lucabrasiinternational@gmail.com</a> or visit our{" "}
        <Link href="/contact">Contact Us</Link> page.
      </p>
    </section>
  );
}
