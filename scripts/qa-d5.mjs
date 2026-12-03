// D5 functional QA: wholesale (A1) end to end and the admin screens (M1, M2).
// Usage: node scripts/qa-d5.mjs   (server must be running; BASE defaults to http://localhost:3000)
// Saves the browser state to .qa-state-d5.json so scripts/screenshots.mjs can capture stateful pages.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE || "http://localhost:3000";
const out = path.join(process.cwd(), "screenshots", "d5", "qa");
fs.mkdirSync(out, { recursive: true });
const products = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "products.json"), "utf8"));
const results = [];
const ok = (name, pass, info = "") => { results.push({ name, pass, info }); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${info ? `  (${info})` : ""}`); };
const shot = (page, name) => page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });
const line = (slug, qty = 1) => {
  const p = products.find((x) => x.slug === slug);
  const v = p.variants[0];
  return { key: v ? `${slug}:${v.id}` : slug, slug, name: p.name, brandName: p.brand, image: p.images[0], price: v?.price ?? p.price, salePrice: v ? v.salePrice : p.salePrice, variantId: v?.id, variantLabel: v ? Object.values(v.options).join(" / ") : undefined, qty, maxPerOrder: p.maxPerOrder, stock: v?.stock ?? p.stock };
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(`${page.url()} :: ${e.message}`));
page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(`${page.url()} :: ${m.text().slice(0, 200)}`));
const go = (p) => page.goto(BASE + p, { waitUntil: "load" });
const text = () => page.locator("body").innerText();

// ---------- A1 wholesale landing and application ----------
await go("/wholesale");
await page.evaluate(() => { localStorage.clear(); });
await go("/wholesale");
await page.waitForSelector("[data-testid=programme-table]");
ok("A1 /wholesale lists the programme tier table", (await page.locator("[data-testid=programme-table] tbody tr").count()) === 8);
await page.click("[data-testid=trade-apply] button[type=submit]");
ok("A1 application validates (GSTIN etc.)", /A GSTIN has 15 characters/.test(await text()));
await page.click("[data-testid=trade-fill]");
await page.click("[data-testid=trade-apply] button[type=submit]");
await page.waitForSelector("[data-testid=trade-status]");
ok("A1 application goes to pending", /under review/i.test(await page.locator("[data-testid=trade-status]").innerText()));
await shot(page, "wholesale-pending");
await page.waitForFunction(() => /Trade account active/.test(document.body.innerText), null, { timeout: 12000 });
ok("A1 mock approval arrives automatically", true);
await shot(page, "wholesale-approved");

// ---------- A1 tier pricing and MOQ in the cart ----------
await page.evaluate((cart) => localStorage.setItem("nm_cart", JSON.stringify(cart)), [line("neo-mx-exhaust-ktm", 3)]);
await go("/cart");
await page.waitForSelector("[data-testid=cart-line]");
ok("A1 cart shows the MOQ nudge below MOQ", (await page.locator("[data-testid=trade-moq]").count()) === 1);
await page.locator("[data-testid=trade-moq] button").click();
await page.waitForSelector("[data-testid=trade-applied]");
const tradeTotal = await page.locator("[data-testid=cart-total]").innerText();
ok("A1 tier price applied at MOQ (5 × ₹17,550)", /87,750/.test(await page.locator("[data-testid=cart-line]").innerText()), tradeTotal);
ok("A1 cart shows trade account and savings", /Tier pricing saves/.test(await page.locator("[data-testid=cart-trade]").innerText()));
await page.locator("[data-testid=trade-applied] button").click(); // add to next tier (10)
await page.waitForFunction(() => /1,63,800/.test(document.querySelector("[data-testid=cart-line]")?.textContent ?? ""));
ok("A1 next tier (10 units at ₹16,380) applies; retail cap of 5 lifted", true);
await shot(page, "cart-trade");

// Trade minimum: a small trade line falls back to retail
await page.evaluate((cart) => localStorage.setItem("nm_cart", JSON.stringify(cart)), [line("ktm-fork-cover", 5)]);
await go("/cart");
await page.waitForSelector("[data-testid=cart-line]");
ok("A1 below the trade minimum, tier price is held back with a reason", (await page.locator("[data-testid=trade-min]").count()) === 1 && /Tier prices apply to trade orders from/.test(await page.locator("[data-testid=cart-trade]").innerText()));

// Product page: cap lifted for trade
await go("/products/neo-mx-exhaust-ktm");
ok("A1 product page shows trade cap (stock, not 5 per order)", await page.waitForFunction(() => /Trade account/.test(document.querySelector("[data-testid=qty-cap]")?.textContent ?? ""), null, { timeout: 8000 }).then(() => true, () => false));

// ---------- A1 trade checkout → B2B invoice ----------
await page.evaluate((cart) => localStorage.setItem("nm_cart", JSON.stringify(cart)), [line("neo-mx-exhaust-ktm", 5)]);
await go("/checkout");
await page.waitForSelector("#co-email");
await page.fill("#co-email", "trade@example.com");
await page.getByRole("button", { name: "Continue to address" }).click();
ok("A1 checkout prefills company and GSTIN", (await page.inputValue("#ad-company")) === "Demo Garage Pvt Ltd" && (await page.inputValue("#ad-tax")) === "29ABCDE1234F1Z5");
await page.fill("#ad-name", "Accounts Desk");
await page.fill("#ad-line1", "Plot 3, Example Industrial Area");
await page.fill("#ad-postal", "560058");
await page.fill("#ad-city", "Bengaluru");
await page.selectOption("#ad-region", "Karnataka");
await page.fill("#ad-phone", "9000000002");
await page.getByRole("button", { name: "Continue to delivery" }).click();
await page.waitForSelector("[data-testid^=carrier-]");
await page.getByRole("button", { name: "Continue to payment" }).click();
ok("A1 checkout summary shows trade price", (await page.locator("[data-testid=summary-trade]").count()) >= 1);
await page.click("[data-testid=pay-netbanking]");
await page.click("[data-testid=place-order]");
await page.waitForURL(/\/pay\//);
await page.click("[data-testid=gw-success]");
await page.waitForSelector("[data-testid=confirmation-ok]");
const tradeOrder = page.url().split("/").pop().split("?")[0];
await go(`/invoice/${tradeOrder}`);
await page.waitForSelector("[data-testid=invoice]");
const inv = await page.locator("[data-testid=invoice]").innerText();
ok("A1 B2B invoice: title, buyer GSTIN, tier note, ITC line", /B2B/.test(inv) && /29ABCDE1234F1Z5/.test(inv) && /Trade tier price/.test(inv) && /input tax credit/.test(inv));
await shot(page, "invoice-b2b");
await go("/wholesale/invoice-preview");
await page.waitForSelector("[data-testid=invoice]");
ok("A1 /wholesale/invoice-preview renders a B2B invoice", /B2B/.test(await page.locator("[data-testid=invoice]").innerText()));
await shot(page, "invoice-preview");

// Quote request from the product page
await go("/products/neomoto-1390-headlight-duke");
// Wait for hydration: in dev the first click can land before React attaches handlers (d6).
await page.waitForLoadState("networkidle").catch(() => {});
await page.getByRole("button", { name: "Request bulk quote" }).click();
const dialog = page.getByRole("dialog");
await dialog.locator("input").nth(1).fill("560058");
await dialog.getByRole("button", { name: "Send quote request" }).click();
await dialog.getByText(/received/).waitFor();
ok("A1 bulk quote request saved", true);

// ---------- Admin ----------
await go("/admin");
await page.waitForSelector("[data-testid=kpis]");
ok("M1 dashboard KPIs (paid orders)", /Revenue · last 7 days \(paid\)/.test(await text()));
await shot(page, "admin-dashboard");
await go("/admin/orders");
await page.waitForSelector("[data-testid=admin-orders]");
const rows = await page.locator("[data-testid=admin-orders] tbody tr").count();
ok("M1 orders list includes storefront + seeded orders", rows >= 8, `${rows} rows`);
await page.locator("[data-testid=admin-orders] tbody tr").filter({ hasText: "Kabir Shah" }).getByRole("link").first().click();
await page.waitForSelector("[data-testid=courier-push]");
await page.getByRole("button", { name: "Simulate API failure" }).click();
await page.waitForFunction(() => /booking failed/i.test(document.body.innerText));
ok("M1 courier push failure is shown", true);
await page.getByRole("button", { name: /Book pickup|Rebook/ }).click();
await page.waitForFunction(() => /Booked with/.test(document.body.innerText));
ok("M1 courier push books an AWB", true);
await page.locator("[data-testid=manual-tracking] input").first().fill("MANUAL123456");
await page.locator("[data-testid=manual-tracking] select").selectOption({ label: "Out for delivery" });
await page.locator("[data-testid=manual-tracking] button[type=submit]").click();
await page.waitForFunction(() => /Tracking updated by staff/.test(document.body.innerText));
ok("M1 manual tracking updates the timeline", true);
await shot(page, "admin-order-detail");

await go("/admin/orders/new");
await page.locator("[data-testid=mo-customer] button").first().click();
await page.click("[data-testid=mo-next]");
await page.fill("[data-testid=mo-override]", "1000");
await page.click("[data-testid=mo-next]");
ok("M1 manual order: override needs a reason", /needs a reason/.test(await text()));
await page.locator("[data-testid=mo-items] input").last().fill("Matched a workshop quote");
await page.click("[data-testid=mo-next]");
await page.click("[data-testid=mo-next]");
await page.click("[data-testid=mo-create]");
await page.waitForURL(/\/admin\/orders\/ord_/);
ok("M1 manual order with price override created", /Price override/.test(await text()));

for (const [route, sel, label] of [
  ["/admin/products", "admin-products", "M1 products table"],
  ["/admin/inventory", "admin-inventory", "M1 inventory table"],
  ["/admin/coupons", "admin-coupons", "M1 coupons"],
  ["/admin/flash-sales", "flash-cap-input", "M1 flash-sale cap"],
  ["/admin/reviews", "review-queue", "M1 review moderation"],
  ["/admin/marketing", "home-sections", "M1 homepage marketing"],
  ["/admin/customers", "admin-customers", "M1 customers"],
  ["/admin/roles", "roles-matrix", "M1 roles"],
  ["/admin/zones", "admin-zones", "M2 zones, countries, currencies"],
  ["/admin/couriers", "rate-tester", "M2 courier settings"],
  ["/admin/emi", "emi-preview", "M2 EMI settings"],
  ["/admin/whatsapp", "wa-preview", "M2 WhatsApp settings"],
]) {
  await go(route);
  const found = await page.waitForSelector(`[data-testid=${sel}]`, { timeout: 15000 }).then(() => true, () => false);
  const isNew = route.match(/zones|couriers|emi|whatsapp/) ? (await page.locator("[data-testid=new-badge]").count()) > 0 : true;
  ok(label, found && isNew);
}

await go("/admin/security");
await page.getByRole("button", { name: "I've scanned it" }).click();
await page.fill("#tfa", "000000");
await page.getByRole("button", { name: "Verify and turn on" }).click();
ok("M1 2FA rejects a wrong code", /didn't match/.test(await text()));
await page.fill("#tfa", "123456");
await page.getByRole("button", { name: "Verify and turn on" }).click();
ok("M1 2FA setup completes with backup codes", (await page.locator("[data-testid=tfa-done]").count()) === 1);

await go("/admin/wholesale");
await page.getByRole("tab", { name: "Quotes" }).click();
ok("M2 quotes include this browser's request", /This browser/i.test(await page.locator("[data-testid=admin-quotes]").innerText()));
await page.getByRole("button", { name: "Send quote" }).first().click();
ok("M2 send quote emails the outbox", /Sent/i.test(await page.locator("[data-testid=admin-quotes]").innerText()));
// Approval from admin: reset to a pending application first
await page.evaluate(() => localStorage.setItem("nm_trade", JSON.stringify({ status: "pending", businessName: "QA Workshop", gstin: "29ABCDE1234F1Z5", email: "qa@example.com", id: "TA-QA1", appliedAt: new Date(Date.now() + 600000).toISOString() })));
await go("/admin/wholesale");
await page.waitForSelector("[data-testid=trade-approvals]");
await page.locator("[data-testid=trade-approvals] >> text=QA Workshop").waitFor();
await page.locator("[data-testid=admin-approve]").first().click();
const tradeNow = await page.evaluate(() => JSON.parse(localStorage.getItem("nm_trade") ?? "null"));
ok("M2 admin approval updates the storefront trade account", tradeNow?.status === "approved");
await shot(page, "admin-wholesale");

await go("/admin/redirects");
await page.click("[data-testid=redirect-sample]");
ok("M2 redirects: loop detected", (await page.locator("[data-testid=issue-loop]").count()) >= 2);
ok("M2 redirects: chain detected", (await page.locator("[data-testid=issue-chain]").count()) >= 1);
await page.getByRole("button", { name: "Flatten all chains" }).click();
ok("M2 redirects: flatten removes chains", (await page.locator("[data-testid=issue-chain]").count()) === 0);
await shot(page, "admin-redirects");

await go("/admin/import");
await page.click("[data-testid=import-sample]");
await page.waitForSelector("[data-testid=import-map]");
await page.getByRole("button", { name: "Check the rows" }).click();
const val = await page.locator("[data-testid=import-validate]").innerText();
ok("M2 import: validation catches bad stock, GST and duplicate SKU", /isn't a whole number/.test(val) && /GST rate missing/.test(val) && /Duplicate SKU/.test(val));
await page.click("[data-testid=import-run]");
await page.waitForSelector("[data-testid=import-done]");
ok("M2 import completes with a summary", true);
await shot(page, "admin-import");

await go("/admin/coupons");
await page.selectOption("[data-testid=admin-role]", "support");
ok("M1 roles: Support can't open marketing screens", (await page.locator("[data-testid=admin-no-access]").count()) === 1);
await page.evaluate(() => localStorage.setItem("nm_admin_role", JSON.stringify("owner")));

await go("/demo/outbox");
ok("U2 outbox has trade emails", /Trade account/i.test(await text()));

// Mobile: admin is desktop-only
const m = await browser.newContext({ viewport: { width: 360, height: 780 } });
const mp = await m.newPage();
await mp.goto(BASE + "/admin", { waitUntil: "load" });
ok("M1 admin shows a desktop-only notice below 1024 px", await mp.locator("[data-testid=admin-desktop-only]").isVisible());
await m.close();

await ctx.storageState({ path: ".qa-state-d5.json" });
if (errors.length) console.log("\nConsole errors:\n" + [...new Set(errors)].join("\n"));
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
await browser.close();
process.exit(failed.length ? 1 : 0);
