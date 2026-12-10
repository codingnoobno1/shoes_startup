"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  DEFAULT_STORE_CONFIG,
  fetchStoreConfig,
  type StoreConfig,
} from "@/lib/storefront-api";
import checkoutStyles from "./checkout.module.css";
import styles from "./footer.module.css";

export function Footer() {
  const pathname = usePathname();
  const [config, setConfig] = useState<StoreConfig>(DEFAULT_STORE_CONFIG);
  useEffect(() => {
    let active = true;
    fetchStoreConfig().then((value) => {
      if (active) setConfig(value);
    });
    return () => {
      active = false;
    };
  }, []);
  if (pathname.startsWith("/admin")) return null;
  if (pathname === "/checkout" || pathname === "/account")
    return (
      <footer className={checkoutStyles.siteFooter}>
        <span>© {new Date().getFullYear()} Luca Brasi International</span>
        <nav aria-label="Checkout policies">
          <Link href="/shipping">Delivery</Link>
          <Link href="/returns">Returns &amp; refunds</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </footer>
    );
  const wa = config.whatsappNumber.replace(/\D/g, "");
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link
              href="/"
              className={styles.logo}
              aria-label="Luca Brasi International home"
            >
              <Image
                src="/brand/luca-brasi-monogram.svg"
                alt=""
                width={42}
                height={42}
              />
              <span>
                <strong>Luca Brasi</strong>
                <small>INTERNATIONAL</small>
              </span>
            </Link>
            <p>
              Considered footwear and refined menswear.
              <br />
              Made part of your everyday story.
            </p>
            <Link className={styles.founder} href="/about">
              {`Meet ${config.ownerName || "our founder"} & the team →`}
            </Link>
            <div className={styles.socials}>
              {config.instagramUrl && (
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram ↗
                </a>
              )}
              {config.facebookUrl && (
                <a
                  href={config.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Facebook ↗
                </a>
              )}
              {config.linkedinUrl && (
                <a
                  href={config.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn ↗
                </a>
              )}
            </div>
          </div>
          <nav className={styles.column} aria-label="Shop footer">
            <h2>The collection</h2>
            <Link href="/shop">Shop all</Link>
            <Link href="/shop?category=leather-shoes">Leather shoes</Link>
            <Link href="/shop?category=shirts">Shirts</Link>
            <Link href="/shop?category=blazers">Blazers</Link>
            <Link href="/shop?category=vests">Vests</Link>
            <Link href="/shop?category=innerwear">Essentials</Link>
          </nav>
          <nav className={styles.column} aria-label="Customer care footer">
            <h2>Customer care</h2>
            <Link href="/account">Your account</Link>
            <Link href="/track-order">Track your order</Link>
            <Link href="/shipping">Shipping &amp; delivery</Link>
            <Link href="/returns">Returns &amp; refunds</Link>
            <Link href="/contact">Contact us</Link>
          </nav>
          <nav className={styles.column} aria-label="Company footer">
            <h2>Luca Brasi</h2>
            <Link href="/about">Our story</Link>
            <Link href="/become-a-distributor">Become a distributor</Link>
            <Link href="/work-with-us">Work with us</Link>
            {wa && (
              <a
                href={"https://wa.me/" + wa}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp support ↗
              </a>
            )}
          </nav>
        </div>
        <div className={styles.contact}>
          <address>{config.address}</address>
          <div>
            {config.supportPhone && (
              <a href={"tel:" + config.supportPhone.replace(/[^+\d]/g, "")}>
                {config.supportPhone}
              </a>
            )}
            {config.email && (
              <a href={"mailto:" + config.email}>{config.email}</a>
            )}
          </div>
        </div>
        <div className={styles.bottom}>
          <span>
            © {new Date().getFullYear()} {config.brandName}
          </span>
          <div>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms &amp; conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
