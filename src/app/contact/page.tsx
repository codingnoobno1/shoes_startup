import type { Metadata } from "next";
import Link from "next/link";
import { InquiryForm } from "@/components/inquiry-form";
import { fetchStoreConfig } from "@/lib/storefront-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Luca Brasi International",
  description: "Business contact details, customer care, WhatsApp support, email, social media links and FAQs for Luca Brasi International.",
};

const faqs = [
  {
    q: "How do I place an order and pay online?",
    a: "Browse products directly on Shop Now, choose your size and colour, add to bag or click Buy Now, and pay securely using UPI QR Code, Google Pay, Debit Cards, or Credit Cards.",
  },
  {
    q: "How long does Pan-India delivery take?",
    a: "Stocked orders are quality-checked and dispatched from Yamuna Nagar, Haryana within 24–48 business hours. Metro and North India orders typically arrive in 2–5 days; other Indian regions in 3–9 business days.",
  },
  {
    q: "How do Dealer Discount Coupons work?",
    a: "Appointed Luca Brasi dealers receive a unique dealer coupon code (such as LBI-DEALER-01). Customers can apply an active dealer coupon directly during checkout.",
  },
  {
    q: "How can I apply for an Authorised Dealership or Bulk Corporate Order?",
    a: "Visit our Become a Distributor page to review our ₹35,000, ₹60,000 and ₹1.5 Lakh participation tiers and submit the single common partner application form.",
  },
];

export default async function ContactPage() {
  const storeConfig = await fetchStoreConfig();
  const waDigits = (storeConfig.whatsappNumber || "").replace(/\D/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello Luca Brasi International, I have a question regarding your collection.")}`
    : "";

  return (
    <>
      <section className="formPage">
        <div className="formIntro">
          <span className="eyebrow">Contact Luca Brasi</span>
          <h1>Customer care &amp; business desk.</h1>
          <p>Questions about sizing, an active order, WhatsApp assistance, or business associations? Our team in Yamuna Nagar is ready to help.</p>
          <div className="contactCard">
            <span>Registered Office</span>
            <address>{storeConfig.brandName}<br />{storeConfig.address}</address>
            <span>Official Email</span>
            <a href={`mailto:${storeConfig.email}`}>{storeConfig.email}</a>
            <span>Customer Care &amp; WhatsApp Support</span>
            <p className="contactHours">{storeConfig.supportHours || "Mon – Sat · 10:00 AM to 7:00 PM IST"}</p>
            <div className="contactActionsRow">
              {waHref && (
                <a className="primaryButton" href={waHref} target="_blank" rel="noopener noreferrer">
                  Chat on WhatsApp →
                </a>
              )}
              <Link className="secondaryOutlineBtn" href="/track-order">
                Track Order
              </Link>
            </div>
            {(storeConfig.instagramUrl || storeConfig.facebookUrl || storeConfig.linkedinUrl || waHref) && (
              <>
                <span>Connect With Us</span>
                <div className="socialLinksRow">
                  {storeConfig.instagramUrl && (
                    <a href={storeConfig.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a>
                  )}
                  {storeConfig.facebookUrl && (
                    <a href={storeConfig.facebookUrl} target="_blank" rel="noopener noreferrer">Facebook</a>
                  )}
                  {storeConfig.linkedinUrl && (
                    <a href={storeConfig.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                  )}
                  {waHref && (
                    <a href={waHref} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        <InquiryForm type="contact" />
      </section>

      <section className="shippingFaq">
        <div>
          <span className="eyebrow">Frequently Asked Questions</span>
          <h2>Quick answers before you reach out.</h2>
        </div>
        <div>
          {faqs.map((faq, idx) => (
            <details open={idx === 0} key={faq.q}>
              <summary>{faq.q}</summary>
              <p>{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
