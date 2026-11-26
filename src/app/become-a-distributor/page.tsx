import type { Metadata } from "next";
import { InquiryForm } from "@/components/inquiry-form";

export const metadata: Metadata = {
  title: "Become a Luca Brasi Partner — Dealership & Distribution",
  description: "Explore Authorised Dealership, Distributor & Retail Partnerships, Corporate & Bulk Orders, and Institutional Sales with Luca Brasi International.",
};

const partnershipTracks = [
  {
    number: "01",
    title: "Authorised Dealership",
    summary: "Represent Luca Brasi International in your city with official brand status, dedicated dealer discount coupons, curated footwear & menswear stock, and launch merchandising guidance.",
  },
  {
    number: "02",
    title: "Distributor & Retail Partnerships",
    summary: "Partner across regional multi-brand menswear outlets and territory distribution networks with structured margins, replenishment priority, and seasonal collection previews.",
  },
  {
    number: "03",
    title: "Corporate & Bulk Orders",
    summary: "Coordinated genuine leather footwear, formal shirts, and tailored blazers for corporate teams, conferences, hospitality staff, and executive gifting.",
  },
  {
    number: "04",
    title: "Institutional & Corporate Sales",
    summary: "Long-term institutional supply programmes with consistent sizing runs, quality certification, GST invoicing, and scheduled Pan-India dispatch from Yamuna Nagar.",
  },
];

const participationTiers = [
  {
    tier: "Tier 01",
    amount: "₹35,000",
    name: "Starter Dealership",
    detail: "Entry-level authorised assortment ideal for boutique menswear counters and new city launches.",
  },
  {
    tier: "Tier 02",
    amount: "₹60,000",
    name: "Authorised Dealer",
    detail: "Full multi-category launch showcase across Leather Shoes, Shirts & Blazers with unique dealer coupon activation.",
  },
  {
    tier: "Tier 03",
    amount: "₹1.5 Lakh",
    name: "Regional Distributor",
    detail: "Priority territory allocation, wider size-run depth, and dedicated commercial support from Luca Brasi International.",
  },
];

export default function DistributorPage() {
  return (
    <>
      <section className="opportunityHero">
        <span className="eyebrow">Become a Luca Brasi Partner</span>
        <h1>Grow with an international<br /><em>menswear identity.</em></h1>
        <p>
          Four structured business association tracks supported by disciplined manufacturing, Pan-India logistics, and dedicated partner coupons.
        </p>
      </section>

      <section className="partnerTracksSection">
        <div className="partnerTracksGrid">
          {partnershipTracks.map((track) => (
            <article className="partnerTrackCard" key={track.number}>
              <span>{track.number}</span>
              <h2>{track.title}</h2>
              <p>{track.summary}</p>
            </article>
          ))}
        </div>

        <div className="tiersSection">
          <div className="brandSectionHead">
            <span className="eyebrow">Dealership Participation Categories</span>
            <h2>Structured entry levels for every market.</h2>
            <p>Select your preferred participation tier in the common application form below; final territory terms are confirmed after mutual discussion.</p>
          </div>
          <div className="tiersGrid">
            {participationTiers.map((item) => (
              <article className="tierCard" key={item.tier}>
                <span>{item.tier}</span>
                <strong>{item.amount}</strong>
                <h3>{item.name}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="opportunityBody">
        <div className="opportunityBenefits">
          <span className="eyebrow">Why Partner With Us</span>
          <h2>One common application.<br />Direct leadership review.</h2>
          <ol>
            <li><span>01</span><div><strong>Distinctive brand positioning</strong><p>Premium visual presentation and coordinated head-to-toe men&apos;s assortment.</p></div></li>
            <li><span>02</span><div><strong>Dedicated dealer coupon codes</strong><p>Up to 20 unique trackable dealer discount codes activated directly as partners are appointed.</p></div></li>
            <li><span>03</span><div><strong>Direct commercial desk</strong><p>Every enquiry is logged straight into our operations desk for prompt follow-up from Yamuna Nagar.</p></div></li>
          </ol>
        </div>
        <div className="formPanel" id="partner-application">
          <h2>Dealer &amp; Partner Application</h2>
          <p>Submit one common enquiry for Dealership, Distribution, Corporate Bulk, or Institutional Sales.</p>
          <InquiryForm type="distributor" compact />
        </div>
      </section>
    </>
  );
}
