// All account requests, OTP delivery and sessions are mocked. No real email is sent.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
);
const origin = process.env.ACCOUNT_TEST_ORIGIN || "http://127.0.0.1:3010";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext();
let signedIn = false,
  enabled = true,
  sent = 0;
const profile = {
  id: 42,
  email: "buyer@example.test",
  fullName: "Test Customer",
};
await context.route("**/api/v1/**", async (route) => {
  const request = route.request(),
    path = new URL(request.url()).pathname;
  if (!path.startsWith("/api/v1/customer/")) return route.abort();
  let status = 200,
    body = {};
  if (path.endsWith("/config")) body = { enabled };
  else if (path.endsWith("/csrf"))
    body = { token: "csrf-test", headerName: "X-XSRF-TOKEN" };
  else if (path.endsWith("/me")) {
    status = signedIn ? 200 : 401;
    body = signedIn ? profile : { error: "Sign in" };
  } else if (path.endsWith("/orders"))
    body = [
      {
        orderCode: "UI-MOCK-ONLY",
        createdAt: "2026-12-10T00:00:00Z",
        paymentStatus: "PAID",
        fulfillmentStatus: "PACKED",
        totalRupees: 8499,
      },
    ];
  else {
    assert.equal(request.headers()["x-xsrf-token"], "csrf-test");
    const input = request.postDataJSON();
    if (path.endsWith("/code")) {
      assert.equal(input.email, profile.email);
      assert.equal(input.fullName, profile.fullName);
      sent++;
      body = {
        challengeId: "12345678-1234-1234-1234-123456789abc",
        expiresInSeconds: 600,
        resendAfterSeconds: 60,
      };
    } else if (path.endsWith("/verify")) {
      if (input.code === "123456") {
        signedIn = true;
        body = profile;
      } else {
        status = 400;
        body = { error: "The code is invalid, expired or no longer usable." };
      }
    } else if (path.endsWith("/logout")) {
      signedIn = false;
      body = { signedOut: true };
    } else return route.abort();
  }
  return route.fulfill({ status, json: body });
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await fs.mkdir("build/account-review", { recursive: true });
try {
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(origin + "/account?preview=themes");
    await page
      .getByRole("heading", { name: "Welcome to Luca Brasi" })
      .waitFor();
    assert.equal(
      await page
        .getByRole("button", { name: "Open storefront theme studio" })
        .count(),
      0,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    assert.equal(
      await page
        .locator("input[name=email]")
        .evaluate((el) => getComputedStyle(el).fontSize),
      "16px",
    );
    await page.screenshot({
      path: `build/account-review/${width}.png`,
      fullPage: true,
    });
  }
  await page.goto(
    origin +
      "/account?next=" +
      encodeURIComponent("/checkout?product=imperial-navy-blazer"),
  );
  await page.getByRole("button", { name: "Send verification code" }).click();
  assert.equal(sent, 0);
  await page.getByLabel("Full name", { exact: true }).fill(profile.fullName);
  await page.getByLabel("Email address", { exact: true }).fill(profile.email);
  await page.getByRole("button", { name: "Send verification code" }).click();
  await page.getByRole("heading", { name: "Verify your email" }).waitFor();
  assert.equal(sent, 1);
  assert.equal(
    await page.getByRole("button", { name: /Resend code in/ }).isDisabled(),
    true,
  );
  await page.getByLabel("Verification code", { exact: true }).fill("000000");
  await page.getByRole("button", { name: "Verify & create account" }).click();
  await page
    .getByRole("alert")
    .filter({ hasText: /invalid/ })
    .waitFor();
  assert.equal(signedIn, false);
  await page.getByLabel("Verification code", { exact: true }).fill("123456");
  await page.getByRole("button", { name: "Verify & create account" }).click();
  await page.getByRole("heading", { name: "Welcome, Test Customer" }).waitFor();
  await page.getByText("UI-MOCK-ONLY", { exact: true }).waitFor();
  assert.equal(
    await page
      .getByRole("link", { name: "Return to checkout" })
      .getAttribute("href"),
    "/checkout?product=imperial-navy-blazer",
  );
  await page.screenshot({
    path: "build/account-review/signed-in.png",
    fullPage: true,
  });
  await page.reload();
  await page.getByRole("heading", { name: "Welcome, Test Customer" }).waitFor();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page.getByRole("heading", { name: "Welcome to Luca Brasi" }).waitFor();
  assert.equal(signedIn, false);
  enabled = false;
  await page.reload();
  await page
    .getByRole("heading", { name: "Accounts are temporarily unavailable" })
    .waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Account layouts, native validation, OTP error, resend lock, activation, session restore and sign-out passed. All email writes were mocked.",
  );
} finally {
  await browser.close();
}
