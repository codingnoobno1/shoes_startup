import assert from "node:assert/strict";
import test from "node:test";
const values = new Map();
const events = new EventTarget();
globalThis.window = {
  localStorage: { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) },
  dispatchEvent: events.dispatchEvent.bind(events),
  addEventListener: events.addEventListener.bind(events),
  removeEventListener: events.removeEventListener.bind(events),
};
const cart = await import("../src/lib/cart-store.ts");
const stored = () => JSON.parse(values.get("lbi-cart-v1") ?? "[]");
function product(storeId, listingId) {
  return { storeId, listingId, storeName: `Store ${storeId}`, slug: "shared-shirt", id: "SH-01", name: "Shirt", image: "/shirt.jpg", mrp: 1500, price: 1000 };
}
test("a second store cannot silently replace the current bag", () => {
  cart.clearCart();
  assert.equal(cart.addToCart(product(1, 10), "M", "Blue", 2), true);
  const original = stored();
  assert.equal(cart.addToCart(product(2, 20), "M", "Blue", 1), false);
  assert.deepEqual(stored(), original);
  assert.equal(cart.addToCart(product(2, 20), "M", "Blue", 1, true), true);
  assert.equal(stored().length, 1);
  assert.equal(stored()[0].storeId, 2);
  assert.equal(stored()[0].listingId, 20);
});
test("options stay distinct and legacy platform carts retain their store boundary", () => {
  cart.clearCart();
  cart.addToCart(product(1, 10), "M", "Blue", 1);
  cart.addToCart(product(1, 10), "L", "Blue", 1);
  assert.equal(stored().length, 2);
  assert.notEqual(stored()[0].key, stored()[1].key);
  cart.clearCart();
  const legacy = { ...product(1, 10), storeId: undefined, listingId: undefined };
  cart.addToCart(legacy, "M", "Blue", 1);
  assert.equal(cart.addToCart(product(2, 20), "M", "Blue", 1), false);
});
