import type { Metadata } from "next";
import Link from "next/link";
import { SPRING_ADMIN_URL } from "@/lib/storefront-api";

export const metadata: Metadata = {
  title: "Store Administration (Spring Boot Native UI)",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <section className="policyShell">
      <div className="policyHead">
        <span className="eyebrow">Spring Boot Native Operations Console</span>
        <h1>Store Administration Has Moved to Spring Boot</h1>
        <p>
          Catalog products, product photo &amp; video uploads (Azure Blob / VM media store), daily pricing &amp; promotional offers, 20 dealer coupons, PostgreSQL orders, and dealership enquiries are managed securely on the native Spring Boot Admin UI.
        </p>
      </div>
      <div className="adminHandoffCard">
        <p>Configured Spring Boot Admin URL: <code>{SPRING_ADMIN_URL}</code></p>
        <div className="heroCtaRow">
          <a className="primaryButton" href={SPRING_ADMIN_URL} rel="noopener noreferrer">
            Open Spring Native Admin Console →
          </a>
          <Link className="secondaryOutlineBtn" href="/">
            Return to Storefront
          </Link>
        </div>
      </div>
    </section>
  );
}
