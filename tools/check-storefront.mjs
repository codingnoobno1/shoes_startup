// Read-only live catalog fixtures; all requests that could write data are blocked.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
);
const origin = process.env.STOREFRONT_TEST_ORIGIN || "http://127.0.0.1:3011";
const live = "https://lucabrasi-prod-store.centralindia.cloudapp.azure.com";
const [original, categories, config] = await Promise.all(
  ["/products", "/categories?includeInactive=true", "/store/config"].map(
    (path) =>
      fetch(live + "/api/v1" + path).then((response) => response.json()),
  ),
);
let products = structuredClone(original),
  offline = false;
const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext();
await context.route("**/api/v1/**", (route) => {
  const request = route.request(),
    path = new URL(request.url()).pathname;
  if (request.method() !== "GET") return route.abort();
  let body;
  if (offline && (path === "/api/v1/products" || path === "/api/v1/categories"))
    return route.fulfill({
      status: 503,
      json: { error: "Fixture unavailable" },
    });
  if (path === "/api/v1/products") body = products;
  else if (path === "/api/v1/categories") body = categories;
  else if (path === "/api/v1/store/config") body = config;
  else if (path.startsWith("/api/v1/products/"))
    body = {
      product: products.find((product) => path.endsWith("/" + product.slug)),
      reviews: [],
      related: products.slice(0, 3),
    };
  else if (path === "/api/v1/customer/me")
    return route.fulfill({ status: 401, json: { error: "Sign in" } });
  else return route.abort();
  return route.fulfill({ json: body });
});
await context.route("**/media/**", async (route) => {
  try {
    const url = new URL(route.request().url());
    const filename = url.pathname.split("/").pop();
    const body = await fs.readFile(
      new URL("../public/products/" + filename, import.meta.url),
    );
    await route.fulfill({ body, contentType: "image/jpeg" });
  } catch {
    await route.abort().catch(() => {});
  }
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const cards = () => page.locator("article[data-product-price]");
await fs.mkdir("build/storefront-review", { recursive: true });
async function expectCount(count) {
  await page.waitForFunction(
    (count) =>
      document.querySelectorAll("article[data-product-price]").length === count,
    count,
  );
}
async function screenshot(name) {
  await page.locator("main img").evaluateAll((images) =>
    Promise.all(
      images.map((image) => {
        image.loading = "eager";
        return image.decode().catch(() => {});
      }),
    ),
  );
  await page.screenshot({
    path: "build/storefront-review/" + name + ".png",
    fullPage: true,
  });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    "Overflow after images loaded: " + name,
  );
}
try {
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    await page.goto(origin + "/");
    await expectCount(Math.min(original.length, 4));
    assert.equal(await page.locator("main h1").count(), 1);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "Home overflow at " + width,
    );
    assert.equal(
      await page
        .locator("header input[name=q]")
        .evaluate((input) => getComputedStyle(input).color),
      "rgb(23, 38, 60)",
    );
    await screenshot("home-" + width);
    await page.goto(origin + "/shop");
    await expectCount(Math.min(original.length, 12));
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "Shop overflow at " + width,
    );
    await screenshot("shop-" + width);
  }
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto(origin + "/");
  await page
    .getByRole("searchbox", { name: "Search the collection" })
    .fill("regent");
  await page
    .getByRole("searchbox", { name: "Search the collection" })
    .press("Enter");
  await page.waitForURL(/\/search\?q=regent/);
  await expectCount(1);
  assert.match(await cards().innerText(), /Regent/i);
  await page.goto(origin + "/shop?category=shirts&sort=price_desc");
  await expectCount(1);
  await page.reload();
  await expectCount(1);
  await page.getByRole("button", { name: "Clear all", exact: true }).click();
  await expectCount(original.length);
  await page
    .getByRole("combobox", { name: "Sort products" })
    .selectOption("price_desc");
  await page.waitForURL(/sort=price_desc/);
  const prices = await cards().evaluateAll((cards) =>
    cards.map((card) => Number(card.dataset.productPrice)),
  );
  assert.deepEqual(
    prices,
    [...prices].sort((a, b) => b - a),
  );
  await page.getByRole("radio", { name: /Under ₹3,000/ }).check();
  await page.waitForURL(/price=under3000/);
  await expectCount(original.filter((product) => product.price < 3000).length);
  assert.ok(
    (
      await cards().evaluateAll((cards) =>
        cards.map((card) => Number(card.dataset.productPrice)),
      )
    ).every((price) => price < 3000),
  );
  await page.goBack();
  await expectCount(original.length);
  assert.ok(!new URL(page.url()).searchParams.has("price"));
  await page.goForward();
  await expectCount(original.filter((product) => product.price < 3000).length);
  await page.goto(origin + "/shop?size=6");
  await expectCount(
    original.filter((product) => product.sizes?.includes("6")).length,
  );
  await page.goto(origin + "/search?q=not-a-real-product");
  await page
    .getByRole("heading", { name: "Nothing quite matches yet." })
    .waitFor();
  assert.equal(await cards().count(), 0);
  await page
    .getByRole("button", { name: "Explore all pieces", exact: true })
    .click();
  await expectCount(original.length);
  const href = await cards()
    .first()
    .getByRole("link", { name: "Choose options", exact: true })
    .getAttribute("href");
  await cards()
    .first()
    .getByRole("link", { name: "Choose options", exact: true })
    .click();
  await page.waitForURL("**" + href);
  await page.getByRole("button", { name: /^Add to bag$/i }).click();
  await page.getByRole("heading", { name: /Your Selection/ }).waitFor();
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("lbi-cart-v1")).length,
    ),
    1,
  );
  await page.getByRole("button", { name: "Close bag", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 950 });
  await page.goto(origin + "/shop");
  await expectCount(original.length);
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  assert.equal(
    await page.getByRole("radio", { name: /Leather shoes/ }).isVisible(),
    true,
  );
  await page.getByRole("radio", { name: /Leather shoes/ }).check();
  await page.waitForURL(/category=leather-shoes/);
  await expectCount(
    original.filter((product) => product.categorySlug === "leather-shoes")
      .length,
  );
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).waitFor();
  await page.keyboard.press("Escape");
  assert.equal(
    await page.getByRole("navigation", { name: "Mobile navigation" }).count(),
    0,
  );
  products = structuredClone(original);
  products[0].stockQuantity = 0;
  await page.goto(origin + "/shop?stock=in");
  await expectCount(
    original.filter(
      (product, index) => index !== 0 && product.stockQuantity !== 0,
    ).length,
  );
  products = Array.from({ length: 25 }, (_, index) => ({
    ...original[0],
    id: 1000 + index,
    skuCode: "FIXTURE-" + index,
    slug: "fixture-" + index,
    name: "Fixture piece " + index,
  }));
  await page.goto(origin + "/shop");
  await expectCount(12);
  await page.getByRole("button", { name: "Next →", exact: true }).click();
  await page.waitForURL(/page=2/);
  await expectCount(12);
  await page.getByRole("button", { name: "Next →", exact: true }).click();
  await page.waitForURL(/page=3/);
  await expectCount(1);
  await page.reload();
  await expectCount(1);
  products = [];
  await page.goto(origin + "/");
  await page
    .getByText("New pieces are on their way. Please check back soon.")
    .waitFor();
  assert.equal(await cards().count(), 0);
  offline = true;
  products = original;
  await page.goto(origin + "/shop");
  await page
    .getByRole("heading", { name: "The collection is taking a moment." })
    .waitFor();
  assert.equal(await cards().count(), 0);
  await page.goto(origin + "/");
  await page.locator("main").getByRole("alert").waitFor();
  assert.equal(await cards().count(), 0);
  offline = false;
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await expectCount(Math.min(original.length, 4));
  assert.deepEqual(errors, []);
  console.log(
    "Landing/shop responsive layouts, search, URL filters, sorting, size, pagination, empty/offline states, mobile navigation and product-to-bag journey passed. All writes were blocked.",
  );
} catch (error) {
  console.error(error);
  console.error("Failure URL:", page.url());
  console.error(
    "Main text:",
    (await page.locator("main").innerText()).slice(0, 2200),
  );
  throw error;
} finally {
  await browser.close();
}
