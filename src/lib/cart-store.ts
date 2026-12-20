"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "@/data/catalog";

export type CartItem = {
  variantId?: number;
  listingId?: number;
  storeId?: number;
  storeName?: string;
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  size: string;
  colour: string;
  quantity: number;
  unitPrice: number;
  mrp: number;
};

const CART_STORAGE_KEY = "lbi-cart-v1";
const CART_EVENT = "lbi-cart-updated";
const CART_DRAWER_EVENT = "lbi-cart-drawer-toggle";
const EMPTY_CART: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

function readCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  const raw = window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]";
  if (raw === cachedRaw) return cachedItems;
  try {
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_CART;
  } catch {
    cachedItems = EMPTY_CART;
  }
  cachedRaw = raw;
  return cachedItems;
}

function writeCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(items);
  cachedRaw = raw;
  cachedItems = items;
  window.localStorage.setItem(CART_STORAGE_KEY, raw);
  window.dispatchEvent(new Event(CART_EVENT));
}

function subscribeCart(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CART_EVENT, callback);
  };
}

export function useCartItems(): CartItem[] {
  return useSyncExternalStore(subscribeCart, readCartSnapshot, () => EMPTY_CART);
}

export function useCartCount(): number {
  const items = useCartItems();
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function addToCart(product: Product, size: string, colour: string, quantity = 1, replaceStore = false): boolean {
  const previous = readCartSnapshot();
  const differentStore = previous.some(item => (item.storeId ?? 1) !== (product.storeId ?? 1));
  if (differentStore && !replaceStore) return false;
  const current = differentStore ? [] : previous;
  const key = `${product.listingId ?? product.slug}::${size}::${colour}`;
  const existing = current.find((item) => item.key === key);
  const next = existing
    ? current.map((item) =>
        item.key === key
          ? { ...item, quantity: Math.min(20, item.quantity + quantity), unitPrice: product.price, mrp: product.mrp }
          : item,
      )
    : [
        ...current,
        {
          key,
          listingId: product.listingId,
          variantId: product.variants?.find(variant => variant.size === size && variant.colour === colour)?.id,
          storeId: product.storeId ?? 1,
          storeName: product.storeName ?? "Luca Brasi International",
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.image,
          size,
          colour,
          quantity: Math.min(20, Math.max(1, quantity)),
          unitPrice: product.price,
          mrp: product.mrp,
        },
      ];
  writeCart(next);
  return true;
}

export function updateCartQuantity(key: string, quantity: number) {
  const current = readCartSnapshot();
  if (quantity <= 0) {
    writeCart(current.filter((item) => item.key !== key));
    return;
  }
  writeCart(current.map((item) => (item.key === key ? { ...item, quantity: Math.min(20, quantity) } : item)));
}

export function removeFromCart(key: string) {
  const current = readCartSnapshot();
  writeCart(current.filter((item) => item.key !== key));
}

export function clearCart() {
  writeCart([]);
}

export function openCartDrawer() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CART_DRAWER_EVENT, { detail: { open: true } }));
  }
}

export function subscribeCartDrawer(listener: (open: boolean) => void) {
  const handler = (event: Event) => {
    const custom = event as CustomEvent<{ open: boolean }>;
    listener(Boolean(custom.detail?.open));
  };
  window.addEventListener(CART_DRAWER_EVENT, handler);
  return () => window.removeEventListener(CART_DRAWER_EVENT, handler);
}
