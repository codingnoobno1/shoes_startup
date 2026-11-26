"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { WHATSAPP_NUMBER } from "@/lib/storefront-api";

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="siteFooter">
      <div className="footerTop">
        <div>
          <Image className="footerLogo" src="/brand/luca-brasi-monogram.svg" alt="Luca Brasi International" width={72} height={72} />
          <span className="eyebrow">Luca Brasi International</span>
          <h2>Quiet confidence,<br />beautifully made.</h2>
          <p className="footerBlurb">
            Genuine leather footwear, tailored cotton shirts, blazers and modern menswear essentials dispatched across India from Yamuna Nagar, Haryana.
          </p>
        </div>
        <div className="footerLinks footerLinksThree">
          <div>
            <h3>Explore</h3>
            <Link href="/">Shop Now</Link>
            <Link href="/about">About Us</Link>
            <Link href="/track-order">Track Order</Link>
            <Link href="/contact">Contact Us</Link>
          </div>
          <div>
            <h3>Business</h3>
            <Link href="/become-a-distributor">Become a Distributor</Link>
            <Link href="/work-with-us">Work With Us</Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello Luca Brasi International, I would like assistance.")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Support ↗
            </a>
          </div>
          <div>
            <h3>Policies</h3>
            <Link href="/shipping">Shipping Policy</Link>
            <Link href="/returns">Returns &amp; Refunds</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
      <div className="footerBottom">
        <address>Luca Brasi International · 218, Lakshmi Garden, Yamuna Nagar, Haryana</address>
        <a href="mailto:lucabrasiinternational@gmail.com">
          lucabrasiinternational@gmail.com
        </a>
        <span>© {new Date().getFullYear()} Luca Brasi International</span>
      </div>
    </footer>
  );
}
