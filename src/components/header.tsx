"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BagIcon, CloseIcon, MenuIcon } from "@/components/icons";
import { openCartDrawer, useCartCount } from "@/lib/cart-store";
import checkoutStyles from "./checkout.module.css";

const links = [
  { href: "/", label: "Shop Now" },
  { href: "/about", label: "About Us" },
  { href: "/become-a-distributor", label: "Become a Distributor" },
  { href: "/work-with-us", label: "Work With Us" },
  { href: "/contact", label: "Contact Us" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const bagCount = useCartCount();

  if (pathname.startsWith("/admin")) return null;
  if (pathname === "/checkout" || pathname === "/account") return (
    <header className={checkoutStyles.siteHeader}>
      <Link href="/" aria-label="Luca Brasi International home">
        <Image src="/brand/luca-brasi-monogram.svg" alt="" width={42} height={42} priority />
        <span><strong>Luca Brasi</strong><small>International</small></span>
      </Link>
      <Link href="/contact">Need help?</Link>
    </header>
  );

  return (
    <>
      <div className="announcement">
        <span>Complimentary Pan-India delivery above ₹2,999</span>
        <span className="announcementDot" />
        <Link href="/track-order" className="announcementLink">Track Your Order</Link>
      </div>
      <header className="siteHeader">
        <Link className="brand" href="/" aria-label="Luca Brasi International home">
          <span className="brandLogo" aria-hidden="true">
            <Image src="/brand/luca-brasi-monogram.svg" alt="" width={48} height={48} priority />
          </span>
          <span className="brandWords">
            <strong>Luca Brasi</strong>
            <small>International</small>
          </span>
        </Link>

        <nav className="desktopNav" aria-label="Primary navigation">
          {links.map((link) => (
            <Link
              className={pathname === link.href ? "active" : ""}
              href={link.href}
              key={link.href}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="headerActions">
          <Link href="/account" className="iconButton" aria-label="Your account" style={{color:"#c9a45d"}}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></svg></Link>
          <button
            type="button"
            className="iconButton"
            onClick={openCartDrawer}
            aria-label={`Open shopping bag (${bagCount} items)`}
          >
            <BagIcon />
            <span className="bagCount">{bagCount}</span>
          </button>
          <button
            type="button"
            className="iconButton menuButton"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle navigation"
            aria-expanded={open}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>

      {open && (
        <nav className="mobileNav" aria-label="Mobile navigation">
          {links.map((link) => (
            <Link href={link.href} key={link.href} onClick={() => setOpen(false)}>
              {link.label}
              <span>↗</span>
            </Link>
          ))}
          <Link href="/track-order" onClick={() => setOpen(false)}>
            Track Order
            <span>↗</span>
          </Link>
          <Link href="/checkout" onClick={() => setOpen(false)}>
            Checkout ({bagCount})
            <span>↗</span>
          </Link>
        </nav>
      )}
    </>
  );
}
