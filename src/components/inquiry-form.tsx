"use client";

import { useState } from "react";
import { ArrowIcon } from "@/components/icons";
import { submitEnquiry } from "@/lib/storefront-api";

type InquiryFormProps = {
  type: "distributor" | "career" | "contact";
  compact?: boolean;
};

export function InquiryForm({ type, compact = false }: InquiryFormProps) {
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (submittedMessage) {
    return (
      <div className="formSuccess" role="status">
        <span>✓</span>
        <h2>Thank you for reaching out.</h2>
        <p>{submittedMessage}</p>
        <button onClick={() => setSubmittedMessage("")} type="button">Send another enquiry</button>
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");
    const data = new FormData(event.currentTarget);
    const association = String(data.get("associationType") ?? "").trim();
    const enquiryType =
      type === "distributor"
        ? association || "DEALERSHIP"
        : type === "career"
          ? "CAREER"
          : "CONTACT";

    const result = await submitEnquiry({
      enquiryType,
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      company: String(data.get("company") ?? ""),
      location: String(data.get("location") ?? ""),
      interest: String(data.get("interest") ?? ""),
      investmentTier: String(data.get("investmentTier") ?? ""),
      message: String(data.get("message") ?? ""),
    });
    setSubmitting(false);
    if (result.ok) {
      setSubmittedMessage(result.message);
    } else {
      setErrorMessage(result.message);
    }
  }

  return (
    <form
      className={`inquiryForm ${compact ? "compact" : ""}`}
      onSubmit={(event) => { void handleSubmit(event); }}
    >
      <div className="fieldGrid">
        <label>
          Full name
          <input name="name" autoComplete="name" required placeholder="Your full name" />
        </label>
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" required placeholder="you@company.com" />
        </label>
        <label>
          Phone / WhatsApp number
          <input name="phone" type="tel" autoComplete="tel" required placeholder="+91" />
        </label>
        {type !== "contact" && (
          <label>
            Company / store name
            <input name="company" autoComplete="organization" placeholder="Store or organisation name" />
          </label>
        )}
        {type === "distributor" && (
          <>
            <label>
              City and state
              <input name="location" required placeholder="e.g. Karnal, Haryana" />
            </label>
            <label>
              Association category
              <select name="associationType" defaultValue="DEALERSHIP" required>
                <option value="DEALERSHIP">Authorised Dealership</option>
                <option value="DISTRIBUTOR">Distributor &amp; Retail Partnership</option>
                <option value="CORPORATE_BULK">Corporate &amp; Bulk Orders</option>
                <option value="INSTITUTIONAL">Institutional &amp; Corporate Sales</option>
              </select>
            </label>
            <label>
              Dealership participation tier
              <select name="investmentTier" defaultValue="₹60,000">
                <option value="₹35,000">Tier 1 — ₹35,000 Dealership Starter</option>
                <option value="₹60,000">Tier 2 — ₹60,000 Authorised Dealer</option>
                <option value="₹1.5 Lakh">Tier 3 — ₹1.5 Lakh Regional Distributor</option>
                <option value="Custom / Bulk">Corporate / Institutional Custom Volume</option>
              </select>
            </label>
            <label>
              Product interest
              <select name="interest" defaultValue="Complete portfolio">
                <option>Complete portfolio</option>
                <option>Men&apos;s Leather Shoes</option>
                <option>Shirts &amp; Blazers</option>
                <option>Vests &amp; Innerwear</option>
              </select>
            </label>
          </>
        )}
        {type === "career" && (
          <label className="fullField">
            Area of interest
            <select name="interest" defaultValue="">
              <option value="" disabled>Select a function</option>
              <option>Retail &amp; Dealer Sales</option>
              <option>Design &amp; Product Development</option>
              <option>Operations &amp; Logistics</option>
              <option>Marketing &amp; Social Media</option>
              <option>Open Application</option>
            </select>
          </label>
        )}
        <label className="fullField">
          {type === "career" ? "Tell us about your background" : "Share your requirements or enquiry"}
          <textarea name="message" required rows={4} placeholder="Include territory, store profile, volume or questions..." />
        </label>
      </div>
      <label className="consentField">
        <input type="checkbox" required />
        <span>I agree to be contacted by Luca Brasi International regarding this enquiry.</span>
      </label>
      {errorMessage && <p className="deliveryError" role="alert">{errorMessage}</p>}
      <button className="primaryButton formSubmit" type="submit" disabled={submitting}>
        {submitting ? "Sending..." : "Submit Enquiry"} <ArrowIcon />
      </button>
    </form>
  );
}
