import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Luca Brasi International collects, protects, and uses customer and partner information.",
};

export default function PrivacyPolicyPage() {
  return (
    <section className="policyShell">
      <div className="policyHead">
        <span className="eyebrow">Data Protection</span>
        <h1>Privacy Policy</h1>
        <p>Luca Brasi International respects your privacy and collects only the information necessary to fulfil orders, coordinate delivery, and respond to business enquiries.</p>
      </div>

      <div className="policyBody">
        <article>
          <h2>1. Information We Collect</h2>
          <p>When you place an order or submit an enquiry, we collect your name, mobile number, email address, delivery address, PIN code, and order details. Prospective partners may also provide business name, territory, and participation tier.</p>
          <p>When you create a customer account, we save your verified email, name, phone number and delivery details, including any landmark you provide. We store a password hash rather than your original password. These details let you sign in, see your orders and fill in your delivery address at checkout.</p>
        </article>
        <article>
          <h2>2. Payment Security</h2>
          <p>Online payments via UPI QR Code, Google Pay, Debit Cards, and Credit Cards are processed directly by PCI-DSS compliant payment gateways (such as Razorpay). Luca Brasi International never stores raw card numbers, CVV codes, or UPI PINs on its servers.</p>
        </article>
        <article>
          <h2>3. How Information Is Used</h2>
          <p>Your information is used solely to confirm orders, issue invoices, dispatch parcels through Indian courier partners, send shipment notifications, prevent fraud, and respond to customer or dealership requests.</p>
        </article>
        <article>
          <h2>4. Contact for Privacy Requests</h2>
          <p>To review, correct, or request deletion of your contact records, write to <a href="mailto:lucabrasiinternational@gmail.com">lucabrasiinternational@gmail.com</a> or postal address: Luca Brasi International, 218, Lakshmi Garden, Yamuna Nagar, Haryana.</p>
        </article>
      </div>
    </section>
  );
}
