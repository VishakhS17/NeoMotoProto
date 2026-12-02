// Live-deploy smoke check: gate, noindex, key pages, checkout through the fake gateway,
// failure scenarios and admin, plus a 360 / 768 / 1440 px pass for horizontal overflow and errors.
// Usage (PowerShell): $env:BASE="https://<app>.vercel.app"; $env:CODE="<access code>"; node scripts/qa-live.mjs
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE;
const CODE = process.env.CODE;
if (!BASE || !CODE) throw new Error("Set BASE and CODE");
process.env.IMG_FILE ||= fs.readdirSync(path.join(process.cwd(), "public", "products")).find((f) => f.endsWith(".jpg"));
const out = path.join(process.cwd(), "screenshots", "deploy");
fs.mkdirSync(out, { recursive: true });
const results = [];
const ok = (name, pass, info = "") => { results.push({ name, pass }); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${info ? `  (${info})` : ""}`); };

const browser = await chromium.launch();

// 1. Gate without the code
{
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  const r = await p.goto(BASE + "/admin");
  ok("Gate: /admin without code lands on /access", /\/access\?next=%2Fadmin/.test(p.url()), p.url().replace(BASE, ""));
  ok("Gate: noindex header on /access", /noindex/.test(r.headers()["x-robots-tag"] ?? ""));
  await p.goto(BASE + "/?code=wrong-code");
  ok("Gate: wrong code is refused", /\/access/.test(p.url()));
  for (const slug of ["neo-performance-suspension-bear-650", "neo-mx-exhaust-ktm"]) {
    await p.goto(BASE + "/products/" + slug);
    ok(`Gate: /products/${slug} without code lands on /access`, /\/access\?next=%2Fproducts%2F/.test(p.url()));
  }
  ok("Gate: /access page itself has noindex meta", (await p.locator('meta[name="robots"][content*="noindex"]').count()) >= 1);
  await ctx.close();
}

// 2. With the code, desktop flows
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(`${page.url()} :: ${e.message}`));
page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(`${page.url()} :: ${m.text().slice(0, 200)}`));
await page.goto(BASE + "/?code=" + encodeURIComponent(CODE), { waitUntil: "load" });
ok("Gate: right code sets cookie and returns to /", new URL(page.url()).pathname === "/" && !page.url().includes("code="));
const home = await page.goto(BASE + "/", { waitUntil: "load" });
ok("Home loads with noindex header", home.status() === 200 && /noindex/.test(home.headers()["x-robots-tag"] ?? ""));
ok("Home has robots noindex meta", (await page.locator('meta[name="robots"][content*="noindex"]').count()) >= 1);
ok("Footer prototype notice", /Design prototype/.test(await page.locator("footer").innerText()));

const prod = await page.goto(BASE + "/products/neo-mx-exhaust-ktm", { waitUntil: "load" });
ok("Product page loads", prod.status() === 200 && (await page.getByRole("button", { name: "Add to cart" }).count()) > 0);
ok("Product page has noindex header and meta", /noindex/.test(prod.headers()["x-robots-tag"] ?? "") && (await page.locator('meta[name="robots"][content*="noindex"]').count()) >= 1);
// Product images must load once the code is entered (they bypass the gate as static assets).
const imgCheck = async (label) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
  });
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 15000 }).catch(() => {});
  const r = await page.evaluate(() => {
    const imgs = [...document.images].filter((i) => /products/.test(i.currentSrc || i.src));
    return { total: imgs.length, broken: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src).slice(0, 3) };
  });
  ok(`${label}: product images load`, r.total > 0 && r.broken.length === 0, `${r.total} images${r.broken.length ? `, broken: ${r.broken.join(", ")}` : ""}`);
};
await imgCheck("Product page");
const direct = await page.request.get(BASE + "/products/" + process.env.IMG_FILE);
ok("Raw product image file served (not redirected)", direct.ok() && /image\//.test(direct.headers()["content-type"] ?? ""), `${direct.status()} ${direct.headers()["content-type"]}`);
await page.goto(BASE + "/products", { waitUntil: "load" });
await imgCheck("Listing");
await page.goto(BASE + "/products/neo-mx-exhaust-ktm", { waitUntil: "load" });
await page.getByRole("button", { name: "Add to cart" }).first().click();
await page.waitForSelector("[data-testid=drawer-subtotal]");
ok("Add to cart opens drawer", true);

await page.goto(BASE + "/checkout", { waitUntil: "load" });
await page.waitForSelector("#co-email");
await page.fill("#co-email", "asha@example.com");
await page.getByRole("button", { name: "Continue to address" }).click();
await page.fill("#ad-name", "Asha Rao");
await page.fill("#ad-line1", "22, 5th Main, Koramangala");
await page.fill("#ad-postal", "560038");
await page.fill("#ad-city", "Bengaluru");
await page.selectOption("#ad-region", "Karnataka");
await page.fill("#ad-phone", "9876543210");
await page.getByRole("button", { name: "Continue to delivery" }).click();
await page.waitForSelector("[data-testid^=carrier-]");
ok("Checkout: courier quotes shown", (await page.locator("[data-testid^=carrier-]").count()) === 3);
await page.getByRole("button", { name: "Continue to payment" }).click();
await page.click("[data-testid=pay-upi]");
await page.click("[data-testid=place-order]");
await page.waitForURL(/\/pay\//);
await page.screenshot({ path: path.join(out, "gateway-1440.png"), fullPage: true });
ok("Fake gateway screen loads", (await page.locator("[data-testid=gw-success]").count()) === 1);
await page.click("[data-testid=gw-success]");
await page.waitForSelector("[data-testid=confirmation-ok]");
ok("Gateway Success reaches order confirmation", true);

await page.goto(BASE + "/demo/failure-scenarios", { waitUntil: "load" });
await page.click("[data-testid=run-all]");
await page.waitForTimeout(4500);
const outcomes = await page.locator("[data-testid^=outcome-]").count();
ok("Failure scenarios: all 12 run", outcomes === 12, String(outcomes));
await page.screenshot({ path: path.join(out, "failure-scenarios-1440.png"), fullPage: true });

const adm = await page.goto(BASE + "/admin", { waitUntil: "load" });
ok("Admin loads", adm.status() === 200 && /Dashboard|KPI|Paid/i.test(await page.locator("main").innerText()));
await page.screenshot({ path: path.join(out, "admin-1440.png") });

// 3. Responsive pass
const pages = [
  ["home", "/"],
  ["product", "/products/neo-performance-suspension-bear-650"],
  ["listing", "/products"],
  ["cart", "/cart"],
  ["checkout", "/checkout"],
  ["failure", "/demo/failure-scenarios"],
  ["wholesale", "/wholesale"],
  ["contact", "/contact"],
  ["access", "/access"],
];
for (const w of [360, 768, 1440]) {
  await page.setViewportSize({ width: w, height: w === 360 ? 780 : 900 });
  for (const [name, p] of pages) {
    const r = await page.goto(BASE + p, { waitUntil: "load" });
    await page.waitForTimeout(400);
    if (w === 360) {
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(500);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(`${w}px ${name}: status ${r.status()}, no horizontal overflow`, r.status() === 200 && overflow <= 0, overflow > 0 ? `+${overflow}px` : "");
    await page.screenshot({ path: path.join(out, `${name}-${w}.png`), fullPage: w === 360 });
  }
}

ok("No page or console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
await browser.close();
const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
