// D4 functional QA: cart, checkout (guest online, COD, international, EMI), the four gateway outcomes,
// order detail, invoice, failure scenarios, outbox and accounts.
// Usage: node scripts/qa-d4.mjs   (server must be running; BASE defaults to http://localhost:3000)
// Saves the browser state to .qa-state.json so scripts/screenshots.mjs can capture order pages.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE || "http://localhost:3000";
const out = path.join(process.cwd(), "screenshots", "d4", "qa");
fs.mkdirSync(out, { recursive: true });
const products = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "products.json"), "utf8"));
const results = [];
const ok = (name, pass, info = "") => { results.push({ name, pass, info }); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${info ? `  (${info})` : ""}`); };
const shot = (page, name) => page.screenshot({ path: path.join(out, `${name}.png`), fullPage: true });

const line = (slug, qty = 1) => {
  const p = products.find((x) => x.slug === slug);
  return { key: slug, slug, name: p.name, brandName: p.brand, image: p.images[0], price: p.price, salePrice: p.salePrice, qty, maxPerOrder: p.maxPerOrder, stock: p.stock };
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(`${page.url()} :: ${m.text().slice(0, 160)} … ${(m.text().match(/^[+-].*$/gm) ?? []).join(" ").slice(0, 300)}`));

const go = (p) => page.goto(BASE + p, { waitUntil: "load" });
const seed = async (cart, extra = {}) => {
  await page.evaluate(({ cart, extra }) => {
    localStorage.setItem("nm_cart", JSON.stringify(cart));
    localStorage.removeItem("nm_coupon");
    localStorage.removeItem("nm_stock_override");
    localStorage.removeItem("nm_ship_pref");
    for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, JSON.stringify(v));
  }, { cart, extra });
};
const orderIdFromUrl = () => page.url().split("/").pop().split("?")[0];

async function fillIndiaAddress({ pin, state, city }) {
  await page.fill("#ad-name", "Asha Rao");
  await page.fill("#ad-line1", "22, 5th Main, Koramangala");
  await page.fill("#ad-postal", pin);
  await page.fill("#ad-city", city);
  await page.selectOption("#ad-region", state);
  await page.fill("#ad-phone", "9876543210");
}

async function checkout({ email = "asha@example.com", pin = "560038", state = "Karnataka", city = "Bengaluru", carrier = null, method = "upi", gift = false } = {}) {
  await go("/checkout");
  await page.waitForSelector("#co-email");
  await page.fill("#co-email", email);
  await page.getByRole("button", { name: "Continue to address" }).click();
  await fillIndiaAddress({ pin, state, city });
  if (gift) {
    await page.locator("#co-gift").check();
    await page.fill("#co-gift-msg", "Happy riding!");
    await page.locator("#co-gift-wrap").check();
  }
  await page.getByRole("button", { name: "Continue to delivery" }).click();
  await page.waitForSelector("[data-testid^=carrier-]");
  if (carrier) await page.click(`[data-testid=carrier-${carrier}]`);
  await page.getByRole("button", { name: "Continue to payment" }).click();
  await page.click(`[data-testid=pay-${method}]`);
}

// ---------- C1 cart ----------
await go("/products/neo-mx-exhaust-ktm");
await page.getByRole("button", { name: "Add to cart" }).first().click();
await page.waitForSelector("[data-testid=drawer-subtotal]");
ok("C1 add to cart opens drawer", true);
await go("/cart");
await page.waitForSelector("[data-testid=cart-line]");
ok("C1 cart page lists the line", (await page.locator("[data-testid=cart-line]").count()) === 1);
await page.getByRole("button", { name: "MONSOON15" }).click();
ok("C1 expired coupon gives a reason", /expired/i.test((await page.locator("[data-testid=coupon-error]").textContent()) ?? ""));
await page.getByRole("button", { name: "RIDE10" }).click();
await page.waitForSelector("[data-testid=coupon-applied]");
ok("C1 RIDE10 applies", true);
await shot(page, "cart-1440");

// Flash cap + stock warning
await seed([line("mobile-phone-holder-navigator", 2), line("ktm-clear-clutch-cover-kit", 2)]);
await go("/cart");
await page.waitForSelector("[data-testid=cart-line]");
ok("C1 flash-sale cap message", (await page.locator("[data-testid=flash-cap]").count()) === 1);
ok("C1 low-stock warning", /Only 2/.test(await page.locator("main").innerText()));
ok("C1 free-shipping bar", (await page.getByRole("progressbar").count()) >= 1);

// ---------- C2 guest online order (UPI, success) ----------
await seed([line("neo-mx-exhaust-ktm")], { nm_coupon: "RIDE10" });
await checkout({ carrier: "primeair", gift: true });
ok("C2 courier choice persists to summary", /PrimeAir/.test(await page.locator("[data-testid=summary-carrier]").first().innerText()));
ok("C2 COD shows a reason when unavailable (over ₹15,000)", /up to ₹15,000/.test(await page.locator("[data-testid=reason-cod]").innerText()));
await page.click("[data-testid=pay-upi]");
await shot(page, "checkout-payment-1440");
await page.click("[data-testid=place-order]");
await page.waitForURL(/\/pay\//);
await shot(page, "gateway-1440");
await page.click("[data-testid=gw-success]");
await page.waitForURL(/\/checkout\/confirmation\//);
await page.waitForSelector("[data-testid=confirmation-ok]");
const guestOrder = orderIdFromUrl();
ok("C2 guest online order confirmed (Success outcome)", true);
ok("U1 guest password setup offered", (await page.locator("[data-testid=guest-setup]").count()) === 1);
await shot(page, "confirmation-1440");
await go(`/invoice/${guestOrder}`);
await page.waitForSelector("[data-testid=invoice]");
const inv = await page.locator("[data-testid=invoice]").innerText();
ok("C3 invoice has HSN and CGST/SGST (Karnataka)", /8714/.test(inv) && /CGST/.test(inv) && /SGST/.test(inv) && /996812/.test(inv));
ok("C3 invoice amount in words", /Rupees .* only/i.test(inv));
await shot(page, "invoice-1440");

// ---------- Gateway: Fail then retry ----------
await seed([line("neomoto-radar-mirrors")]);
await checkout({ pin: "682001", state: "Kerala", city: "Kochi", method: "card" });
await page.click("[data-testid=place-order]");
await page.waitForURL(/\/pay\//);
await page.click("[data-testid=gw-fail]");
await page.waitForSelector("[data-testid=state-failed]");
ok("C2 Fail outcome shows retry", true);
await shot(page, "payment-failed-1440");
await page.click("[data-testid=retry-payment]");
await page.waitForURL(/\/pay\//);
ok("C3 retry shows attempt 2", /attempt 2/.test(await page.locator("main").innerText()));
await page.click("[data-testid=gw-success]");
await page.waitForSelector("[data-testid=confirmation-ok]");
const keralaOrder = orderIdFromUrl();
ok("C3 retry payment succeeds", true);
await go(`/invoice/${keralaOrder}`);
await page.waitForSelector("[data-testid=invoice]");
ok("C3 inter-state invoice uses IGST", /IGST/.test(await page.locator("[data-testid=invoice]").innerText()));

// ---------- Gateway: Pending ----------
await seed([line("ktm-cnc-tank-cap")]);
await checkout({ method: "netbanking" });
await page.click("[data-testid=place-order]");
await page.waitForURL(/\/pay\//);
await page.click("[data-testid=gw-pending]");
await page.waitForSelector("[data-testid=state-pending]");
ok("C2 Pending outcome", true);
await page.click("[data-testid=pending-confirm]");
await page.waitForSelector("[data-testid=confirmation-ok]");
ok("C2 Pending then bank confirms", true);

// ---------- Gateway: Closed tab ----------
await seed([line("asmax-t10-tyre-inflator")]);
await checkout({ method: "upi" });
await page.click("[data-testid=place-order]");
await page.waitForURL(/\/pay\//);
await page.click("[data-testid=gw-closed]");
await page.waitForURL(/\/pay\/closed/);
await page.click("[data-testid=reopen-store]");
await page.waitForURL(/\/orders\//);
ok("C2 Closed tab shows confirming", (await page.locator("[data-testid=state-confirming]").count()) === 1);
await page.waitForSelector("[data-testid=state-confirming]", { state: "detached", timeout: 15000 }).catch(() => {});
ok("C2 webhook confirms the closed-tab order", /Confirmed · paid/i.test(await page.locator("main").innerText()));
await page.click("[data-testid=advance-shipment]");
await page.click("[data-testid=advance-shipment]");
ok("C3 tracking timeline advances to Shipped with AWB", /AWB/.test(await page.locator("[data-testid=tracking-timeline]").innerText()));
await shot(page, "order-detail-1440");

// ---------- COD order ----------
await seed([line("mobile-phone-holder-navigator")]);
await checkout({ pin: "682001", state: "Kerala", city: "Kochi", method: "cod" });
await page.click("[data-testid=place-order]");
await page.waitForURL(/\/checkout\/confirmation\//);
await page.waitForSelector("[data-testid=confirmation-ok]");
ok("C2 COD order confirmed", /cash or UPI/.test(await page.locator("main").innerText()));

// ---------- COD unavailable reason + EMI (no-cost) ----------
await seed([line("neo-performance-suspension-bear-650")]);
await checkout({ method: "upi" });
const codReason = await page.locator("[data-testid=reason-cod]").innerText();
ok("C2 COD unavailable with visible reason (suspension)", /Suspension/i.test(codReason), codReason.slice(0, 80));
await page.click("[data-testid=pay-emi]");
ok("A3 checkout EMI shows no-cost plans", /No-cost/.test(await page.locator("[data-testid=emi-plans]").innerText()));
await shot(page, "checkout-emi-1440");
const gstBtn = page.getByRole("button", { name: /Includes GST/ }).last();
await gstBtn.click();
ok("C2 GST breakdown in summary", (await page.locator("[data-testid=gst-breakdown]").count()) >= 1);

// EMI below minimum
await seed([line("mobile-phone-holder-navigator")]);
await checkout({ method: "upi" });
ok("A3 EMI not available below ₹3,000", /EMI not available below/.test(await page.locator("[data-testid=reason-emi]").innerText()));

// ---------- Sold out during checkout ----------
await seed([line("neomoto-universal-headlight-visor")]);
await checkout({ method: "upi" });
await page.locator("summary", { hasText: "Demo controls" }).click();
await page.click("[data-testid=demo-sellout]");
await page.click("[data-testid=place-order]");
ok("C4 sold out during checkout dialog", (await page.locator("[data-testid=soldout-modal]").count()) === 1);
await page.keyboard.press("Escape");

// ---------- International order ----------
await seed([line("neo-mx-exhaust-ktm")], { nm_country: "GB", nm_currency: "GBP" });
await go("/checkout");
await page.waitForSelector("#co-email");
await page.fill("#co-email", "overseas.buyer@example.com");
await page.getByRole("button", { name: "Continue to address" }).click();
ok("I1 UK labels (Postcode, County)", /Postcode/.test(await page.locator("label[for=ad-postal]").innerText()) && (await page.locator("label[for=ad-region]").count()) === 1);
await page.fill("#ad-name", "Sam Taylor");
await page.fill("#ad-line1", "1 Example Street");
await page.fill("#ad-postal", "12345");
await page.fill("#ad-city", "London");
await page.fill("#ad-phone", "7700900123");
await page.getByRole("button", { name: "Continue to delivery" }).click();
ok("I1 invalid UK postcode rejected", /valid Postcode/.test(await page.locator("main").innerText()));
await page.fill("#ad-postal", "SW1A 1AA");
await page.getByRole("button", { name: "Continue to delivery" }).click();
await page.waitForSelector("[data-testid=intl-shipping]");
ok("I1 zone rate and duties notice", /Zone B/.test(await page.locator("[data-testid=intl-shipping]").innerText()) && (await page.locator("[data-testid=duties-notice]").count()) === 1);
await page.getByRole("button", { name: "Continue to payment" }).click();
ok("I1 COD unavailable abroad with reason", /Indian addresses only/.test(await page.locator("[data-testid=reason-cod]").innerText()));
await page.click("[data-testid=place-order]");
ok("I1 duties acknowledgement required", /import duties/.test(await page.locator("[role=alert]").first().innerText()));
await page.locator("#co-duties").check();
ok("I1 total in GBP", /£/.test(await page.locator("[data-testid=summary-total]").first().innerText()));
await shot(page, "checkout-intl-1440");
await page.click("[data-testid=place-order]");
await page.waitForURL(/\/pay\//);
ok("I1 gateway charges GBP", /£/.test(await page.locator("[data-testid=gw-amount]").innerText()));
await page.click("[data-testid=gw-success]");
await page.waitForSelector("[data-testid=confirmation-ok]");
const intlOrder = orderIdFromUrl();
ok("I1 international order confirmed", true);
await go(`/invoice/${intlOrder}`);
await page.waitForSelector("[data-testid=invoice]");
ok("I1 export invoice", /Export invoice/i.test(await page.locator("[data-testid=invoice]").innerText()));
await page.evaluate(() => { localStorage.setItem("nm_country", JSON.stringify("IN")); localStorage.setItem("nm_currency", JSON.stringify("INR")); });

// ---------- Track lookup ----------
await go("/track");
await page.waitForSelector("text=Orders placed in this browser");
ok("C3 track page lists browser orders", true);

// ---------- C4 failure scenarios ----------
await go("/demo/failure-scenarios");
await page.click("[data-testid=run-all]");
await page.waitForTimeout(4500);
const outcomes = await page.locator("[data-testid^=outcome-]").count();
ok("C4 all 12 scenarios run to an outcome", outcomes === 12, `${outcomes}`);
await shot(page, "failure-scenarios-1440");
// Tracking failure state
const trk = page.locator("[data-testid=scenario-tracking-fails] a").first();
await trk.click();
await page.waitForURL(/\/orders\//);
await page.click("[data-testid=refresh-tracking]");
await page.waitForSelector("[data-testid=tracking-error]");
ok("C4 tracking refresh failure state", true);

// ---------- U2 outbox ----------
await go("/demo/outbox");
await page.waitForSelector("[data-testid=outbox-item]");
await page.click("[data-testid=sim-abandoned]");
await page.click("[data-testid=sim-review]");
const outboxText = await page.locator("main").innerText();
ok("U2 outbox has order, abandoned cart, review, refund and failed mails", ["Order confirmation", "Abandoned cart", "Review request", "Refund", "Failed"].every((t) => outboxText.toLowerCase().includes(t.toLowerCase())));
await shot(page, "outbox-1440");

// ---------- U1 accounts ----------
// Guest password setup on an order page
await go(`/orders/${guestOrder}`);
await page.waitForSelector("[data-testid=guest-setup]");
await page.fill("#gs-pw", "Ride2026!go");
await page.fill("#gs-pw2", "Ride2026!go");
await page.getByRole("button", { name: "Create my account" }).click();
await page.waitForSelector("[data-testid=guest-setup-done]");
ok("U1 guest password setup creates an account", true);
await go("/account/orders");
await page.waitForSelector("[data-testid=account-orders]", { timeout: 8000 }).catch(() => {});
ok("U1 guest's order appears in account", (await page.locator("[data-testid=account-orders] li").count()) >= 1);
await page.getByRole("button", { name: "Sign out" }).click();

// Email OTP sign-up (with a wrong code first)
await go("/account/signup");
await page.fill("#su-name", "Neha Kulkarni");
await page.fill("#su-email", "neha.rider@example.com");
await page.click("[data-testid=signup-send]");
await page.waitForSelector("[data-testid=otp-code]");
const code = (await page.locator("[data-testid=otp-code]").innerText()).trim();
await page.fill("#otp", code === "000000" ? "111111" : "000000");
await page.getByRole("button", { name: "Verify" }).click();
ok("U1 wrong OTP rejected", /Wrong code/.test(await page.locator("#otp-msg").innerText()));
await page.fill("#otp", code);
await shot(page, "signup-otp-1440");
await page.getByRole("button", { name: "Verify" }).click();
await page.waitForURL(/\/account\?welcome=1/);
ok("U1 email OTP sign-up", /Welcome to Neomoto/.test(await page.locator("main").innerText()));
await page.getByRole("button", { name: "Sign out" }).click();

// Forgot password for that account
await go("/account/forgot");
await page.fill("#fp-email", "neha.rider@example.com");
await page.getByRole("button", { name: "Send reset code" }).click();
await page.waitForSelector("[data-testid=otp-code]");
await page.fill("#otp", (await page.locator("[data-testid=otp-code]").innerText()).trim());
await page.getByRole("button", { name: "Verify" }).click();
await page.fill("#fp-pw", "NewPass#2026");
await page.fill("#fp-pw2", "NewPass#2026");
await page.getByRole("button", { name: "Save and sign in" }).click();
await page.waitForURL(/reset=1/);
ok("U1 forgot password resets and signs in", true);
await page.getByRole("button", { name: "Sign out" }).click();

// Phone + password sign-up
await go("/account/signup");
await page.getByRole("tab", { name: "Phone + password" }).click();
await page.fill("#su-name2", "Karan Singh");
await page.fill("#su-phone", "9811122233");
await page.fill("#su-pw", "Thump3r!650");
await page.click("[data-testid=signup-phone]");
await page.waitForURL(/\/account(\?|$)/);
await page.waitForSelector("text=Karan", { timeout: 8000 }).catch(() => {});
ok("U1 phone + password sign-up", /Karan/.test(await page.locator("main").innerText()));
await page.getByRole("button", { name: "Sign out" }).click();

// Demo password login + seeded order history
await go("/account/login");
await page.getByRole("tab", { name: "Password" }).click();
await page.fill("#li-id", "rider@example.com");
await page.fill("#li-pw", "wrongpass");
await page.click("[data-testid=password-login]");
await page.waitForTimeout(300);
await page.fill("#li-pw", "demo1234");
await page.click("[data-testid=password-login]");
await page.waitForURL(/\/account$/);
await go("/account/orders");
await page.waitForSelector("[data-testid=account-orders]", { timeout: 8000 }).catch(() => {});
const riderOrders = await page.locator("[data-testid=account-orders] li").count();
ok("U1 demo password login with order history", riderOrders >= 2, `${riderOrders}`);
await shot(page, "account-orders-1440");
await go("/account/addresses");
await page.waitForSelector("[data-testid=address-list]");
const before = await page.locator("[data-testid=address-list] > div").count();
await page.click("[data-testid=add-address]");
await page.fill("#ad-label", "Workshop");
await fillIndiaAddress({ pin: "400001", state: "Maharashtra", city: "Mumbai" });
await page.getByRole("button", { name: "Save address" }).click();
ok("U1 add address", (await page.locator("[data-testid=address-list] > div").count()) === before + 1);
await go("/account/profile");
await page.fill("#pf-bike", "Interceptor 650");
await page.getByRole("button", { name: "Save changes" }).click();
ok("U1 profile saves", /Profile saved/.test(await page.locator("body").innerText()));
await page.getByRole("button", { name: "Sign out" }).click();

// Mock Google
await go("/account/login");
await page.click("[data-testid=google-mock]");
await page.click("[data-testid=google-rider]");
await page.waitForURL(/\/account$/);
ok("U1 mock Google sign-in", true);
// Email OTP login
await page.getByRole("button", { name: "Sign out" }).click();
await go("/account/login");
await page.fill("#li-email", "rider@example.com");
await page.click("[data-testid=send-code]");
await page.waitForSelector("[data-testid=otp-code]");
await page.fill("#otp", (await page.locator("[data-testid=otp-code]").innerText()).trim());
await page.getByRole("button", { name: "Verify" }).click();
await page.waitForURL(/\/account$/);
ok("U1 email OTP sign-in", true);

// Wishlist
await page.evaluate(() => localStorage.setItem("nm_wishlist", JSON.stringify(["neo-mx-exhaust-ktm", "ryan-handguard"])));
await go("/account/wishlist");
await page.waitForSelector("[data-testid=wishlist-grid]");
ok("U1 wishlist shows saved parts", (await page.locator("[data-testid=wishlist-grid] article").count()) === 2);

// Checkout signed in: saved addresses offered
await seed([line("ktm-mudguard-extender")]);
await go("/checkout");
await page.waitForSelector("text=Saved addresses");
ok("C2 signed-in checkout offers saved addresses", true);

ok("no page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
// Browser state (demo orders, accounts) for scripts/screenshots.mjs (STATE=.qa-state.json). Gitignored.
await ctx.storageState({ path: path.join(process.cwd(), ".qa-state.json") });
fs.writeFileSync(path.join(process.cwd(), ".qa-orders.json"), JSON.stringify({ guestOrder, keralaOrder, intlOrder }));
await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
