// Run against a production storefront with PLAYWRIGHT_MODULE pointing to Playwright.
// CHECKOUT_TEST_ORIGIN defaults to http://127.0.0.1:3009. Public catalog reads
// supply fixtures; every order, coupon and payment request is intercepted.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  pathToFileURL(
    path.resolve(
      process.env.PLAYWRIGHT_MODULE ||
        "build/browser/node_modules/playwright/index.mjs",
    ),
  ).href
);
const origin = process.env.CHECKOUT_TEST_ORIGIN || "http://127.0.0.1:3009";
const live = "https://lucabrasi-prod-store.centralindia.cloudapp.azure.com";
const products = await fetch(live + "/api/v1/products").then((r) => r.json());
const categories = await fetch(live + "/api/v1/categories").then((r) =>
  r.json(),
);
const settings = await fetch(live + "/api/v1/store/config").then((r) =>
  r.json(),
);
const product = products.find((p) => p.slug === "imperial-navy-blazer");
assert.ok(product);
const variants = JSON.parse(product.sizesJson || "[]");
const colours = JSON.parse(product.coloursJson || "[]");
const size = product.sizes?.[0] || variants[0] || "36";
const colour = product.colours?.[0]?.name || colours[0]?.name || "Midnight";
const query =
  "/checkout?" +
  new URLSearchParams({ product: product.slug, size, colour, qty: "1" });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext();
let configured = true,
  verified = false,
  mismatch = false;
let orderRequests = 0;
await context.route("**/api/v1/**", async (route) => {
  const url = new URL(route.request().url());
  let body;
  if (url.pathname === "/api/v1/products") body = products;
  else if (url.pathname === "/api/v1/categories") body = categories;
  else if (url.pathname === "/api/v1/store/config") body = settings;
  else if (url.pathname === "/api/v1/orders") {
    orderRequests++;
    const payload = route.request().postDataJSON();
    assert.equal(payload.items[0].productSlug, product.slug);
    const amount =
      (product.price +
        (product.price >= settings.freeDeliveryThreshold
          ? 0
          : settings.flatDeliveryFee)) *
      100;
    body = {
      orderCode: "UI-MOCK-ONLY",
      paymentConfigured: configured,
      paymentStatus: "PENDING",
      keyId: "rzp_test_mock",
      razorpayOrderId: "order_mock",
      amountPaise: mismatch ? amount + 100 : amount,
      currency: "INR",
    };
  } else if (url.pathname === "/api/v1/payments/verify")
    body = {
      verified,
      orderCode: "UI-MOCK-ONLY",
      paymentStatus: verified ? "PAID" : "PENDING",
    };
  else if (url.pathname === "/api/v1/coupons/validate")
    body = { valid: false, message: "This code is not active." };
  else return route.abort();
  return route.fulfill({ json: body });
});
await context.route("https://checkout.razorpay.com/**", (route) =>
  route.fulfill({
    contentType: "application/javascript",
    body: "window.Razorpay = class { constructor(config){window.mockCheckout=config} on(){} open(){window.mockCheckoutOpened=true} };",
  }),
);
await context.route("**/media/**", async (route) => {
  const url = new URL(route.request().url());
  const response = await context.request.get(live + url.pathname);
  await route.fulfill({ response });
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await fs.mkdir("build/checkout-review", { recursive: true });
try {
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto(origin + query);
    await page
      .getByRole("heading", { name: "Your order", exact: true })
      .waitFor();
    assert.equal(
      await page
        .getByRole("button", { name: "Open storefront theme studio" })
        .count(),
      0,
    );
    const layout = await page.evaluate(() => ({
      width: innerWidth,
      content: document.documentElement.scrollWidth,
      input: parseFloat(
        getComputedStyle(document.querySelector("input[name=name]")).fontSize,
      ),
    }));
    assert.ok(layout.content <= width + 1, JSON.stringify(layout));
    assert.ok(layout.input >= (width < 760 ? 16 : 14));
    assert.equal(
      await page
        .locator("main h1")
        .evaluate((el) => getComputedStyle(el).color),
      "rgb(18, 34, 62)",
    );
    assert.equal(
      await page
        .locator("input[name=name]")
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgb(255, 255, 255)",
    );
    await page
      .locator('aside[aria-label="Order summary"] img')
      .evaluate(async (image) => {
        await image.decode();
      });
    await page.screenshot({
      path: `build/checkout-review/${width}.png`,
      fullPage: true,
    });
  }
  await page.goto(origin + "/checkout");
  await page.getByRole("heading", { name: "Your bag is empty" }).waitFor();
  await page.goto(origin + "/checkout?product=unknown-product");
  await page
    .getByRole("heading", { name: "This item is unavailable" })
    .waitFor();
  await page.evaluate(
    (item) => localStorage.setItem("lbi-cart-v1", JSON.stringify([item])),
    {
      key: "test-cart",
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.imageUrl,
      size,
      colour,
      quantity: 1,
      unitPrice: 1,
      mrp: product.price,
    },
  );
  await page.goto(origin + "/checkout");
  await page
    .getByRole("heading", { name: "Your order", exact: true })
    .waitFor();
  const button = page.getByRole("button", { name: /Continue to pay/ });
  await button.waitFor();
  await button.click();
  assert.equal(
    orderRequests,
    0,
    "Browser validation must block incomplete forms",
  );
  for (const [name, value] of Object.entries({
    name: "UI Test Buyer",
    phone: "9876543210",
    email: "buyer@example.test",
    address: "Test address 12",
    city: "Yamuna Nagar",
    state: "Haryana",
    pincode: "135001",
  }))
    await page.locator(`[name=${name}]`).fill(value);
  configured = false;
  await button.click();
  await page
    .getByText(/Your order is saved, but payment is unavailable/)
    .waitFor();
  assert.equal(
    await page.getByRole("heading", { name: "Payment confirmed" }).count(),
    0,
  );
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("lbi-cart-v1")).length,
    ),
    1,
  );
  configured = true;
  mismatch = true;
  await button.click();
  await page.getByText(/Your order total has changed/).waitFor();
  mismatch = false;
  await button.click();
  await page.waitForFunction(() => window.mockCheckoutOpened);
  await page.evaluate(() =>
    window.mockCheckout.handler({
      razorpay_payment_id: "pay_mock",
      razorpay_signature: "mock",
    }),
  );
  await page.getByText(/Payment is not confirmed yet/).waitFor();
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("lbi-cart-v1")).length,
    ),
    1,
  );
  verified = true;
  await page.evaluate(() => {
    window.mockCheckoutOpened = false;
  });
  await button.click();
  await page.waitForFunction(() => window.mockCheckoutOpened);
  await page.evaluate(() =>
    window.mockCheckout.handler({
      razorpay_payment_id: "pay_mock",
      razorpay_signature: "mock",
    }),
  );
  await page.getByRole("heading", { name: "Payment confirmed" }).waitFor();
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("lbi-cart-v1")).length,
    ),
    0,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Checkout layout, validation, empty states, amount mismatch and payment confirmation checks passed. All payment writes were mocked.",
  );
} finally {
  await browser.close();
}
