"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CloseIcon } from "@/components/icons";
import {
  removeFromCart,
  subscribeCartDrawer,
  updateCartQuantity,
  useCartItems,
} from "@/lib/cart-store";
import { inr } from "@/lib/money";

export function CartDrawer() {
  const [open, setOpen] = useState(false);
  const items = useCartItems();

  useEffect(() => subscribeCartDrawer(setOpen), []);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const freeThreshold = 2999;
  const remaining = Math.max(0, freeThreshold - subtotal);

  return (
    <>
      {open && <button className="cartScrim" onClick={() => setOpen(false)} aria-label="Close shopping bag" />}
      <aside className={`cartDrawer ${open ? "open" : ""}`} aria-hidden={!open} inert={!open} aria-label="Shopping bag">
        <header className="cartDrawerHead">
          <div>
            <span>Luca Brasi Bag</span>
            <h2>Your Selection ({items.reduce((sum, i) => sum + i.quantity, 0)})</h2>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close bag">
            <CloseIcon />
          </button>
        </header>

        <div className="cartProgress">
          {remaining > 0 ? (
            <p>Add <strong>{inr.format(remaining)}</strong> more for complimentary Pan-India delivery.</p>
          ) : (
            <p><strong>Complimentary Pan-India delivery unlocked.</strong></p>
          )}
        </div>

        <div className="cartDrawerBody">
          {items.length === 0 ? (
            <div className="cartEmpty">
              <p>Your shopping bag is currently empty.</p>
              <Link href="/shop" className="primaryButton" onClick={() => setOpen(false)}>
                Explore the collection
              </Link>
            </div>
          ) : (
            <ul className="cartList">
              {items.map((item) => (
                <li key={item.key} className="cartItem">
                  <div className="cartItemImg">
                    <Image src={item.image} alt={item.name} fill sizes="84px" />
                  </div>
                  <div className="cartItemInfo">
                    <Link href={`/product/${item.slug}`} onClick={() => setOpen(false)}>
                      <strong>{item.name}</strong>
                    </Link>
                    <small>{item.colour} · Size {item.size}</small>
                    <div className="cartItemBottom">
                      <div className="cartQty">
                        <button type="button" onClick={() => updateCartQuantity(item.key, item.quantity - 1)} aria-label="Decrease quantity">−</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => updateCartQuantity(item.key, item.quantity + 1)} aria-label="Increase quantity">+</button>
                      </div>
                      <strong>{inr.format(item.unitPrice * item.quantity)}</strong>
                    </div>
                    <button type="button" className="cartRemove" onClick={() => removeFromCart(item.key)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <footer className="cartDrawerFoot">
            <div className="cartTotalRow">
              <span>Subtotal</span>
              <strong>{inr.format(subtotal)}</strong>
            </div>
            <small>Dealer coupons &amp; delivery applied at secure checkout.</small>
            <Link className="primaryButton cartCheckoutBtn" href="/checkout" onClick={() => setOpen(false)}>
              Proceed to Checkout →
            </Link>
          </footer>
        )}
      </aside>
    </>
  );
}
