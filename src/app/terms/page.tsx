import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Commercial terms, pricing, dealer coupons, and governing jurisdiction for Luca Brasi International.",
};

export default function TermsPage() {
  return (
    <section className="policyShell">
      <div className="policyHead">
        <span className="eyebrow">Legal Terms</span>
        <h1>Terms &amp; Conditions</h1>
        <p>By accessing or placing an order through the Luca Brasi International website, you agree to the following commercial terms.</p>
      </div>

      <div className="policyBody">
        <article>
          <h2>1. Pricing, MRP &amp; Promotional Offers</h2>
          <p>All listed prices are in Indian Rupees (INR) and inclusive of applicable taxes unless stated otherwise. Promotional titles (such as Startup Offer, Launch Offer, and Limited Period Offer) and daily discounts may change at management&apos;s discretion; confirmed orders retain the verified checkout price.</p>
        </article>
        <article>
          <h2>2. Dealer Discount Coupons</h2>
          <p>Unique dealer coupons are valid only when activated for an appointed Luca Brasi International dealer and are subject to minimum order value, validity dates, and usage limits verified server-side at checkout.</p>
        </article>
        <article>
          <h2>3. Order Confirmation &amp; Payment</h2>
          <p>Orders placed on this storefront use advance online payment and are confirmed only upon verified payment capture from our payment provider.</p>
        </article>
        <article>
          <h2>4. Business Associations &amp; Dealerships</h2>
          <p>Submitting a dealership or distributor enquiry (including indicative participation tiers of ₹35,000, ₹60,000, or ₹1.5 Lakh) does not constitute a binding franchise agreement until formal written terms are executed by Luca Brasi International.</p>
        </article>
        <article>
          <h2>5. Governing Jurisdiction</h2>
          <p>These terms are governed by the laws of India, with jurisdiction at Yamuna Nagar, Haryana.</p>
        </article>
      </div>
    </section>
  );
}
