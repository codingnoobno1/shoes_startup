"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import checkoutStyles from "./checkout.module.css";
import {
  DEFAULT_STORE_CONFIG,
  fetchStoreConfig,
  resolveMediaUrl,
  type StoreConfig,
} from "@/lib/storefront-api";

function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v4H8v7h4v-7h3l1-4h-4V7.5c0-.8.7-1.5 1.5-1.5H15V3z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 10.5v6M8 7.5v.1M12 16.5v-3.5a2 2 0 0 1 4 0v3.5M12 10.5v6" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.5 11.8a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.8z" />
      <path d="M9.5 9.2c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.5-.1.7l-.5.6c-.1.2-.2.4 0 .6a6.4 6.4 0 0 0 2.7 2.4c.2.1.4.1.6-.1l.6-.7c.2-.2.5-.2.7-.1l1.6.8c.3.1.4.3.4.6 0 .6-.4 1.3-1 1.6-.5.3-1.2.4-2.1.1a9.4 9.4 0 0 1-5.6-5.2c-.4-.9-.3-1.7.1-2.5z" />
    </svg>
  );
}

export function Footer() {
  const pathname = usePathname();
  const [config, setConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchStoreConfig().then((live) => {
      if (active) {
        setConfig(live);
        setPhotoFailed(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  if (pathname.startsWith("/admin")) return null;
  if (pathname === "/checkout" || pathname === "/account") return (
    <footer className={checkoutStyles.siteFooter}>
      <span>© {new Date().getFullYear()} Luca Brasi International</span>
      <nav aria-label="Checkout policies">
        <Link href="/shipping">Delivery</Link>
        <Link href="/returns">Returns &amp; refunds</Link>
        <Link href="/privacy">Privacy</Link>
      </nav>
    </footer>
  );

  const waDigits = (config.whatsappNumber || "").replace(/\D/g, "");
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello Luca Brasi International, I would like assistance.")}`
    : "";
  const ownerInitial = (config.ownerName || "T").trim().charAt(0).toUpperCase() || "T";
  const ownerPhoto = config.ownerPhotoUrl?.trim() || (config.ownerName?.trim() === "Tarun Sharma" ? "/team/tarun-sharma.png" : "");
  const showPhoto = Boolean(ownerPhoto) && !photoFailed;
  const hasOwnerProfile = Boolean(config.ownerName?.trim() || config.ownerDescription?.trim() || showPhoto);
  const hasSocials = Boolean(config.instagramUrl || config.facebookUrl || config.linkedinUrl || waHref);

  return (
    <footer className="siteFooter">
      <div className="footerTop">
        <div>
          <Image className="footerLogo" src="/brand/luca-brasi-monogram.svg" alt={config.brandName} width={72} height={72} />
          <span className="eyebrow">{config.brandName}</span>
          <h2>International Design.<br />Export Quality.</h2>
          <p className="footerBlurb">
            Footwear and apparel shaped by carefully selected materials, refined finishing, comfort and dependable quality.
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
            {waHref && (
              <a href={waHref} target="_blank" rel="noopener noreferrer">
                WhatsApp Support ↗
              </a>
            )}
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

      {(hasOwnerProfile || hasSocials) && (
        <div className="footerOwnerBand">
          {hasOwnerProfile && (
            <div className="footerOwnerProfile">
              <div className="footerOwnerAvatar">
                {showPhoto ? (
                  <Image
                    src={resolveMediaUrl(ownerPhoto)}
                    alt={config.ownerName || "Founder"}
                    width={82}
                    height={82}
                    onError={() => setPhotoFailed(true)}
                  />
                ) : (
                  <span>{ownerInitial}</span>
                )}
              </div>
              <div className="footerOwnerMeta">
                <span className="footerOwnerKicker">Meet the Founder</span>
                <h3>{config.ownerName}</h3>
                {config.ownerTitle && <small>{config.ownerTitle}</small>}
                {config.ownerDescription && <p>{config.ownerDescription}</p>}
              </div>
            </div>
          )}

          {hasSocials && (
            <div className="footerSocialWrap">
              <span className="footerOwnerKicker">Connect With {config.brandName}</span>
              <div className="footerSocialLinks">
                {config.instagramUrl && (
                  <a className="footerSocialBtn" href={config.instagramUrl} target="_blank" rel="noopener noreferrer">
                    <InstagramIcon />
                    <span>Instagram</span>
                  </a>
                )}
                {config.facebookUrl && (
                  <a className="footerSocialBtn" href={config.facebookUrl} target="_blank" rel="noopener noreferrer">
                    <FacebookIcon />
                    <span>Facebook</span>
                  </a>
                )}
                {config.linkedinUrl && (
                  <a className="footerSocialBtn" href={config.linkedinUrl} target="_blank" rel="noopener noreferrer">
                    <LinkedInIcon />
                    <span>LinkedIn</span>
                  </a>
                )}
                {waHref && (
                  <a className="footerSocialBtn footerSocialWa" href={waHref} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="footerBottom">
        <address>{config.brandName} · {config.address}</address>
        {config.supportPhone && <a href={`tel:${config.supportPhone.replace(/\D/g, "")}`}>{config.supportPhone}</a>}
        <a href={`mailto:${config.email}`}>
          {config.email}
        </a>
        <span>© {new Date().getFullYear()} {config.brandName}</span>
      </div>
    </footer>
  );
}
