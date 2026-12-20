"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BagIcon,
  CloseIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from "@/components/icons";
import { openCartDrawer, useCartCount } from "@/lib/cart-store";
import checkoutStyles from "./checkout.module.css";
import styles from "./header.module.css";

const departments = [
  { slug: "leather-shoes", name: "Leather shoes" },
  { slug: "shirts", name: "Shirts" },
  { slug: "blazers", name: "Blazers" },
  { slug: "vests", name: "Vests" },
  { slug: "innerwear", name: "Essentials" },
];
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const bagCount = useCartCount();
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  if (pathname.startsWith("/admin")) return null;
  if (pathname === "/checkout" || pathname === "/account")
    return (
      <header className={checkoutStyles.siteHeader}>
        <Link href="/" aria-label="Luca Brasi International home">
          <Image
            src="/brand/luca-brasi-monogram.svg"
            alt=""
            width={42}
            height={42}
            priority
          />
          <span>
            <strong>Luca Brasi</strong>
            <small>International</small>
          </span>
        </Link>
        <Link href="/contact">Need help?</Link>
      </header>
    );
  function closeMenu() {
    setOpen(false);
  }
  return (
    <div className={styles.chrome}>
      <div className={styles.topbar}>
        <span>Considered footwear. Refined menswear.</span>
        <div>
          <Link href="/track-order">Track your order</Link>
          <span aria-hidden="true">·</span>
          <Link href="/contact">Customer care</Link>
        </div>
      </div>
      <header className={styles.header}>
        <Link
          className={styles.brand}
          href="/"
          aria-label="Luca Brasi International home"
          onClick={closeMenu}
        >
          <Image
            src="/brand/luca-brasi-monogram.svg"
            alt=""
            width={43}
            height={43}
            priority
          />
          <span>
            <strong>Luca Brasi</strong>
            <small>INTERNATIONAL</small>
          </span>
        </Link>
        <form className={styles.search} action="/search" role="search">
          <SearchIcon width={18} />
          <label className="srOnly" htmlFor="site-search">
            Search the collection
          </label>
          <input
            id="site-search"
            name="q"
            type="search"
            maxLength={100}
            placeholder="Search shoes, shirts, blazers…"
            autoComplete="off"
          />
          <button type="submit" aria-label="Search">
            <SearchIcon width={18} />
          </button>
        </form>
        <div className={styles.actions}>
          <Link
            href="/account"
            className={styles.account}
            aria-label="Your account"
            onClick={closeMenu}
          >
            <UserIcon />
            <span>Account</span>
          </Link>
          <button
            type="button"
            onClick={openCartDrawer}
            aria-label={`Open shopping bag (${bagCount} items)`}
          >
            <BagIcon />
            <span className={styles.bagCount}>{bagCount}</span>
          </button>
          <button
            className={styles.menuButton}
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="store-mobile-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>
      <div className={styles.navigation}>
        <nav aria-label="Collections">
          <Link href="/stores" aria-current={pathname.startsWith("/stores") ? "page" : undefined}>Stores</Link>
          <Link
            href="/shop"
            aria-current={pathname === "/shop" ? "page" : undefined}
          >
            All collections
          </Link>
          {departments.map((item) => (
            <Link href={"/shop?category=" + item.slug} key={item.slug}>
              {item.name}
            </Link>
          ))}
        </nav>
        <nav aria-label="About Luca Brasi">
          <Link href="/about">Our story</Link>
          <Link href="/become-a-distributor">Become a partner ↗</Link>
        </nav>
      </div>
      {open && (
        <nav
          id="store-mobile-nav"
          className={styles.mobileNav}
          aria-label="Mobile navigation"
        >
          <Link href="/stores" onClick={closeMenu}>Browse stores</Link>
          <Link href="/shop" onClick={closeMenu}>
            Shop all collections
          </Link>
          <Link href="/account" onClick={closeMenu}>
            Your account
          </Link>
          <Link href="/about" onClick={closeMenu}>
            Our story
          </Link>
          <Link href="/track-order" onClick={closeMenu}>
            Track your order
          </Link>
          <Link href="/become-a-distributor" onClick={closeMenu}>
            Become a partner
          </Link>
          <Link href="/work-with-us" onClick={closeMenu}>
            Work with us
          </Link>
          <Link href="/contact" onClick={closeMenu}>
            Contact &amp; support
          </Link>
        </nav>
      )}
    </div>
  );
}
