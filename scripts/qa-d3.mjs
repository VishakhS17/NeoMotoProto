// D3 functional QA: listing filters/sort/load more, search + empty state, product page widgets.
// Usage: node scripts/qa-d3.mjs   (server must be running; BASE defaults to http://localhost:3000)
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE || "http://localhost:3000";
const out = path.join(process.cwd(), "screenshots", "d3", "qa");
fs.mkdirSync(out, { recursive: true });
const results = [];
const ok = (name, pass, info = "") => { results.push({ name, pass, info }); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${info ? `  (${info})` : ""}`); };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

const count = async () => Number((await page.locator("main p[aria-live=polite] span").first().textContent()) ?? -1);
const cards = () => page.locator("main ul li article");
const prices = async () => page.$$eval("main ul li article", (els) => els.map((e) => { const t = e.querySelector("div.nums > div > span")?.textContent ?? ""; return Number(t.replace(/[^\d]/g, "")); }));

// ---------- Listing ----------
await page.goto(`${BASE}/products`, { waitUntil: "load" });
const all = await count();
ok("listing shows all products", all === 36, `${all}`);
ok("load more: first page is 12 cards", (await cards().count()) === 12);
await page.getByRole("button", { name: /Load 12 more/ }).click();
ok("load more adds 12", (await cards().count()) === 24);

await page.locator("aside").getByLabel("Exhaust").check();
const ex = await count();
ok("category filter: Exhaust", ex === 4, `${ex}`);
ok("URL updated with cat", page.url().includes("cat=exhaust"));
await page.locator("aside").getByLabel("Exhaust").uncheck();

await page.locator("aside").getByLabel("Asmax").check();
ok("brand filter: Asmax", (await count()) === 4);
await page.locator("aside").getByText("In stock only").click();
ok("in-stock removes sold-out S2", (await count()) === 3);
await page.getByRole("button", { name: "Clear all" }).first().click();
ok("clear all resets", (await count()) === 36);

await page.locator("aside").getByLabel("40% off or more").check();
const off = await count();
ok("discount filter 40%+", off > 0 && off < 36, `${off}`);
await page.getByRole("button", { name: "Clear all" }).first().click();

await page.locator("aside").getByLabel(/Under ₹2,000/).check();
const cheap = await prices();
ok("price bucket under ₹2,000", cheap.length > 0 && cheap.every((p) => p < 2000), cheap.join(","));
await page.getByRole("button", { name: "Clear all" }).first().click();

await page.locator("aside").getByLabel("Royal Enfield 650 collection").check();
ok("curated collection filter: RE 650", (await count()) >= 3, `${await count()}`);
await page.getByRole("button", { name: "Clear all" }).first().click();

await page.getByLabel("Sort products").selectOption("price-asc");
let ps = await prices();
ok("sort price low→high", ps.every((p, i) => i === 0 || ps[i - 1] <= p), ps.slice(0, 6).join(","));
await page.getByLabel("Sort products").selectOption("price-desc");
ps = await prices();
ok("sort price high→low", ps.every((p, i) => i === 0 || ps[i - 1] >= p), ps.slice(0, 6).join(","));
ok("URL has sort", page.url().includes("sort=price-desc"));
await page.screenshot({ path: path.join(out, "listing-sorted-1440.png") });

// Reload keeps state from URL
await page.goto(`${BASE}/products?cat=other-accessories&brand=ktm&sort=price-asc`, { waitUntil: "load" });
ok("filters restored from URL", (await count()) === 3, `${await count()}`);

// ---------- Search ----------
await page.goto(`${BASE}/products?q=intercom`, { waitUntil: "load" });
ok("search 'intercom'", (await count()) === 3, `${await count()}`);
await page.goto(`${BASE}/products?q=silencer`, { waitUntil: "load" });
ok("search synonym 'silencer' → exhausts", (await count()) >= 3, `${await count()}`);
await page.goto(`${BASE}/products?q=zzzz`, { waitUntil: "load" });
ok("search empty state", await page.getByText("No parts match “zzzz”").isVisible());
await page.screenshot({ path: path.join(out, "search-empty-1440.png"), fullPage: true });
await page.goto(`${BASE}/search?q=handguard`, { waitUntil: "load" });
ok("/search redirects to listing", page.url().includes("/products?q=handguard"));

// ---------- Landing pages ----------
await page.goto(`${BASE}/collections/suspension`, { waitUntil: "load" });
ok("collection page hero + 3 parts", (await page.locator("h1").textContent()) === "Suspension" && (await count()) === 3);
await page.goto(`${BASE}/brands/ktm`, { waitUntil: "load" });
ok("brand page KTM", (await page.locator("h1").textContent()) === "KTM" && (await count()) === 4, `${await count()}`);

// ---------- Quick view ----------
await page.goto(`${BASE}/products`, { waitUntil: "load" });
await page.locator("main ul li article").first().hover();
await page.getByRole("button", { name: "Quick view" }).first().click();
ok("quick view opens", await page.getByRole("dialog").isVisible());
await page.screenshot({ path: path.join(out, "quick-view-1440.png") });
await page.keyboard.press("Escape");

// ---------- Product page ----------
const pdp = `${BASE}/products/neo-mx-exhaust-ktm`;
await page.goto(pdp, { waitUntil: "load" });
// WhatsApp link
let href = decodeURIComponent((await page.getByTestId("wa-product").getAttribute("href")) ?? "");
ok("WhatsApp number", href.startsWith("https://wa.me/917996366686?text="), href.slice(0, 40));
ok("WhatsApp has name + variant + price + link", href.includes("Neo MX Exhaust for KTM (Duke 390 (Gen 3))") && href.includes("₹19,499") && href.includes("/products/neo-mx-exhaust-ktm"), href);
await page.getByRole("button", { name: "RC 390" }).click();
href = decodeURIComponent((await page.getByTestId("wa-product").getAttribute("href")) ?? "");
ok("WhatsApp follows variant price", href.includes("(RC 390)") && href.includes("₹19,999"), href);

// EMI eligible
ok("EMI eligible state", await page.getByTestId("emi-available").isVisible());
await page.getByRole("button", { name: "View EMI plans" }).click();
ok("EMI plans modal with bank list", (await page.locator("dialog, [role=dialog] select option").count()) >= 5);
await page.screenshot({ path: path.join(out, "emi-plans-1440.png") });
await page.keyboard.press("Escape");

// Wholesale tiers + quote
ok("wholesale tier table", await page.getByTestId("wholesale-tiers").isVisible());
await page.getByRole("button", { name: "Demo: preview as an approved trade account" }).click();
ok("trade account approved state", await page.getByText("Trade account active").isVisible());
await page.getByRole("button", { name: "Request bulk quote" }).click();
await page.getByRole("button", { name: "Send quote request" }).click();
ok("quote validation (PIN missing)", await page.getByText("Enter a 6-digit delivery PIN code.").isVisible());
await page.getByLabel("Delivery PIN").fill("560058");
await page.getByRole("button", { name: "Send quote request" }).click();
ok("quote submitted", await page.getByText(/Request Q-\d+ received/).isVisible());
await page.screenshot({ path: path.join(out, "quote-done-1440.png") });
await page.keyboard.press("Escape");
await page.getByRole("button", { name: "Demo: preview as a retail shopper" }).click();

// Delivery estimator (domestic)
await page.getByPlaceholder("Enter PIN code").fill("12345");
await page.getByRole("button", { name: "Check", exact: true }).click();
ok("invalid PIN message", await page.getByText("Enter a valid 6-digit PIN code.").isVisible());
await page.getByPlaceholder("Enter PIN code").fill("560038");
await page.getByRole("button", { name: "Check", exact: true }).click();
const opts = page.getByRole("radiogroup", { name: "Courier options" }).getByRole("radio");
ok("3 courier quotes", (await opts.count()) === 3);
ok("cheapest + fastest tags", (await page.getByText("Cheapest", { exact: true }).count()) >= 1 && (await page.getByText("Fastest", { exact: true }).count()) >= 1);
await opts.nth(2).click();
const pref = await page.evaluate(() => localStorage.getItem("nm_ship_pref"));
ok("courier choice saved for checkout", !!pref && pref.includes("primeair"), pref ?? "");
ok("COD over ₹15,000 blocked with reason", (await page.getByTestId("cod-reason").textContent()).includes("15,000"));
await page.getByTestId("cod-reason").scrollIntoViewIfNeeded();
await page.screenshot({ path: path.join(out, "delivery-domestic-1440.png"), fullPage: false });
await page.getByPlaceholder("Enter PIN code").fill("790001");
await page.getByRole("button", { name: "Check", exact: true }).click();
ok("COD blocked PIN reason", await page.getByTestId("cod-reason").isVisible());
await page.getByPlaceholder("Enter PIN code").fill("990001");
await page.getByRole("button", { name: "Check", exact: true }).click();
ok("non-serviceable PIN", await page.getByText(/Army or Field Post/).isVisible());

// COD allowed on a mid-price part; PrimeAir has no COD
await page.goto(`${BASE}/products/ryan-handguard`, { waitUntil: "load" });
await page.getByPlaceholder("Enter PIN code").fill("682001");
await page.getByRole("button", { name: "Check", exact: true }).click();
await page.getByRole("radio", { name: "COD" }).click();
ok("COD: PrimeAir unavailable, others carry COD fee", await page.getByText("No cash on delivery with this courier").isVisible());
await page.getByRole("radiogroup", { name: "Courier options" }).scrollIntoViewIfNeeded();
await page.screenshot({ path: path.join(out, "delivery-cod-1440.png") });
await page.goto(pdp, { waitUntil: "load" });

// International
await page.getByLabel("Ship to country").selectOption("GB");
ok("intl zone rate + duties notice", (await page.getByTestId("intl-estimate").isVisible()) && (await page.getByText("Import duties are paid by you on delivery.").isVisible()));
ok("currency switched to GBP", (await page.locator("main").textContent()).includes("£"));
ok("EMI hidden for non-INR", await page.getByText("EMI and Pay Later are available on Indian cards only.").isVisible());
await page.screenshot({ path: path.join(out, "delivery-intl-1440.png") });
await page.getByLabel("Ship to country").selectOption("IN");

// EMI below minimum + not-in-trade state
await page.goto(`${BASE}/products/mobile-phone-holder-navigator`, { waitUntil: "load" });
ok("EMI below-minimum state", await page.getByTestId("emi-unavailable").isVisible());
ok("no wholesale tiers state", await page.getByTestId("wholesale-none").isVisible());
ok("flash sale cap shown", await page.getByTestId("flash-sale").isVisible());
await page.getByRole("button", { name: "Increase quantity" }).click();
ok("increase disabled at cap", await page.getByRole("button", { name: "Increase quantity" }).isDisabled());
ok("quantity capped at 2", (await page.getByRole("textbox", { name: "Quantity" }).inputValue()) === "2" && (await page.getByTestId("qty-cap").textContent()).includes("Max 2"));

// No-cost EMI on suspension; COD blocked on suspension
await page.goto(`${BASE}/products/neo-performance-suspension-bear-650`, { waitUntil: "load" });
ok("no-cost EMI offer on suspension", await page.getByText("No-cost EMI").first().isVisible());
await page.getByPlaceholder("Enter PIN code").fill("560038");
await page.getByRole("button", { name: "Check", exact: true }).click();
ok("COD blocked for suspension with reason", (await page.getByTestId("cod-reason").textContent()).includes("Suspension"));

// Add to cart and sold-out
await page.getByRole("button", { name: "Add to cart" }).first().click();
ok("add to cart opens drawer", await page.getByRole("dialog").first().isVisible());
await page.goto(`${BASE}/products/asmax-s2-intercom`, { waitUntil: "load" });
ok("sold-out product disables buying", await page.getByRole("button", { name: "Sold out" }).first().isDisabled());

// Reviews
await page.goto(`${BASE}/products/neo-performance-suspension-bear-650#reviews`, { waitUntil: "load" });
await page.getByRole("button", { name: "Write a review" }).click();
await page.getByRole("button", { name: "Submit review" }).click();
ok("review validation", await page.getByText("Choose a star rating.").isVisible());
await page.locator("[role=dialog] label").filter({ hasText: "4 stars" }).click();
await page.getByLabel("Headline").fill("Great on the highway");
await page.getByLabel("Your review").fill("Much calmer over expansion joints, easy preload adjustment.");
await page.getByLabel("Name").fill("Test Rider");
await page.getByRole("button", { name: "Submit review" }).click();
ok("review awaiting moderation", await page.getByText("Awaiting moderation").isVisible());

// ---------- Info pages ----------
for (const r of ["/policies/shipping", "/policies/refund", "/policies/privacy", "/policies/terms", "/faq", "/about", "/contact"]) {
  const res = await page.goto(BASE + r, { waitUntil: "load" });
  ok(`${r} 200`, res.status() === 200);
}
await page.goto(`${BASE}/contact`, { waitUntil: "load" });
await page.getByRole("radio", { name: "Order status" }).click();
const wa = decodeURIComponent((await page.getByTestId("wa-contact").getAttribute("href")) ?? "");
ok("contact topic opens WhatsApp with topic text", wa.includes("update on my order"), wa.slice(0, 90));
const nf = await page.goto(`${BASE}/no-such-page`, { waitUntil: "load" });
ok("404 page", nf.status() === 404 && (await page.getByText("Wrong turn").isVisible()));

ok("no page errors", errors.length === 0, errors.join(" | "));
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
