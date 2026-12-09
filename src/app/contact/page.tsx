import type { Metadata } from "next";
import Link from "next/link";
import { InquiryForm } from "@/components/inquiry-form";
import { fetchStoreConfig } from "@/lib/storefront-api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Luca Brasi International",
  description: "Contact Luca Brasi International for product, order, dealership, distribution and corporate enquiries.",
};

const contactDetails = {
  brandName: "LUCA BRASI INTERNATIONAL",
  address: "218, Luxmi Garden, Yamuna Nagar, Haryana – 135002, India.",
  email: "lucabrasiinternational@gmail.com",
  phone: "+91 81681 09080",
  phoneHref: "+918168109080",
  whatsappNumber: "918168109080",
};

const faqs = [
  {
    q: "What can I contact Luca Brasi about?",
    a: "We can assist with questions about products, orders, dealership opportunities, distribution partnerships and corporate enquiries.",
  },
  {
    q: "How can I reach customer support?",
    a: "Email lucabrasiinternational@gmail.com or call or WhatsApp +91 81681 09080 for product and order assistance.",
  },
  {
    q: "Do you work with businesses?",
    a: "Yes. We welcome enquiries for dealership opportunities, distribution partnerships, bulk orders and business collaborations.",
  },
  {
    q: "Where is Luca Brasi International based?",
    a: "Our office is at 218, Luxmi Garden, Yamuna Nagar, Haryana – 135002, India.",
  },
];

export default async function ContactPage() {
  const storeConfig = await fetchStoreConfig();
  const waHref = `https://wa.me/${contactDetails.whatsappNumber}?text=${encodeURIComponent("Hello Luca Brasi International, I have a question regarding your products, order or business opportunities.")}`;

  return (
    <>
      <section className="formPage">
        <div className="formIntro">
          <span className="eyebrow">Contact Us</span>
          <h1>We would love<br />to hear from you.</h1>
          <p>Whether you have questions about our products, orders, dealership opportunities, distribution partnerships or corporate enquiries, our team is here to assist you.</p>
          <div className="contactCard">
            <span>Our Address</span>
            <address>{contactDetails.brandName}<br />{contactDetails.address}</address>
            <span>Customer Support</span>
            <a href={`mailto:${contactDetails.email}`}>Email: {contactDetails.email}</a>
            <a href={`tel:${contactDetails.phoneHref}`}>Phone / WhatsApp: {contactDetails.phone}</a>
            <span>Business Enquiries</span>
            <p className="contactHours">For dealership opportunities, distribution partnerships, bulk orders and business collaborations, please get in touch with us.</p>
            <div className="contactActionsRow">
              <a className="primaryButton" href={waHref} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp →
              </a>
              <Link className="secondaryOutlineBtn" href="/track-order">
                Track Order
              </Link>
            </div>
            {(storeConfig.instagramUrl || storeConfig.facebookUrl || storeConfig.linkedinUrl) && (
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
                  <a href={waHref} target="_blank" rel="noopener noreferrer">WhatsApp</a>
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
