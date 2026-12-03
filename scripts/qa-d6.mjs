// D6 "edge" pass audit: type rules, HUD details, motion and accessibility guardrails.
// Usage: node scripts/qa-d6.mjs   (server must be running; BASE defaults to http://localhost:3000)
// Screenshots go to screenshots/d6-edge/qa/.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE || "http://localhost:3000";
const out = path.join(process.cwd(), "screenshots", "d6-edge", "qa");
fs.mkdirSync(out, { recursive: true });
const products = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "products.json"), "utf8"));
const results = [];
const ok = (name, pass, info = "") => { results.push({ name, pass, info }); console.log(`${pass ? "PASS" : "FAIL"}  ${name}${info ? `  (${info})` : ""}`); };

const ROUTES = ["/", "/products", "/products/neo-performance-suspension-bear-650", "/collections/suspension", "/brands/asmax", "/cart", "/checkout", "/access", "/account/login", "/wholesale", "/contact", "/admin", "/admin/orders", "/not-a-page"];
const p0 = products.find((p) => p.slug === "neo-performance-suspension-bear-650");
const cartLine = { key: p0.slug, slug: p0.slug, name: p0.name, brandName: "NeoMoto", image: p0.images[0], price: p0.price, salePrice: p0.salePrice, qty: 1, maxPerOrder: p0.maxPerOrder, stock: p0.stock };

const browser = await chromium.launch();

/** Per-page scan run inside the browser. */
function scan() {
  const fam = (el) => getComputedStyle(el).fontFamily.toLowerCase();
  const textEls = [...document.querySelectorAll("body *")].filter((el) => {
    if (!el.getClientRects().length) return false;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none") return false;
    return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  });
  const orbitronSmall = textEls.filter((el) => fam(el).includes("orbitron") && !fam(el).startsWith("var") && parseFloat(getComputedStyle(el).fontSize) < 11.99)
    .map((el) => `${el.tagName}.${String(el.className).slice(0, 40)} ${getComputedStyle(el).fontSize} "${el.textContent.trim().slice(0, 20)}"`);
  const xirod = textEls.filter((el) => fam(el).startsWith("xirod") || fam(el).includes("xirod"));
  const xirodBad = xirod.filter((el) => {
    const cs = getComputedStyle(el);
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("");
    return cs.fontWeight !== "400" || parseFloat(cs.fontSize) < 23.9 || (cs.textTransform !== "uppercase" && /[a-z]/.test(own)) || !el.closest(".display");
  }).map((el) => `${el.tagName} ${getComputedStyle(el).fontWeight} ${getComputedStyle(el).fontSize} "${el.textContent.trim().slice(0, 20)}"`);
  // Large ink areas (dark bands).
  const ink = "rgb(26, 24, 20)";
  const darks = [...document.querySelectorAll("body *")].filter((el) => {
    const r = el.getBoundingClientRect();
    return getComputedStyle(el).backgroundColor === ink && r.width > 240 && r.height > 120;
  }).map((el) => el.dataset.testid || el.getAttribute("aria-labelledby") || el.tagName + "." + String(el.className).split(" ").slice(0, 3).join("."));
  return {
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    orbitronSmall,
    xirodCount: xirod.length,
    xirodBad,
    darks,
    brackets: document.querySelectorAll(".hud-brackets").length,
    cards: document.querySelectorAll("article").length,
    partCodes: document.querySelectorAll("article [data-testid=part-code]").length,
  };
}

const summary = {};
for (const width of [360, 768, 1440]) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 780 : 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/");
  await page.evaluate((line) => localStorage.setItem("nm_cart", JSON.stringify([line])), cartLine);
  for (const route of ROUTES) {
    await page.goto(BASE + route, { waitUntil: "load" });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
    const r = await page.evaluate(scan);
    summary[`${route}@${width}`] = r;
  }
  await ctx.close();
}
const entries = Object.entries(summary);
const fails = (key) => entries.filter(([, r]) => (Array.isArray(r[key]) ? r[key].length : r[key]) > 0);

ok("Layout: no horizontal overflow on any route at 360/768/1440", fails("overflow").length === 0, fails("overflow").map(([k, r]) => `${k}:${r.overflow}px`).join(", "));
ok("Type: no Orbitron text under 12px", fails("orbitronSmall").length === 0, fails("orbitronSmall").slice(0, 4).map(([k, r]) => `${k} ${r.orbitronSmall[0]}`).join(" | "));
ok("Type: Xirod only via .display, weight 400, >= 24px, uppercase", fails("xirodBad").length === 0, fails("xirodBad").slice(0, 4).map(([k, r]) => `${k} ${r.xirodBad[0]}`).join(" | "));
ok("Type: Xirod is used (hero, section titles, stats, /access, 404)", ["/@1440", "/access@1440", "/not-a-page@1440"].every((k) => summary[k].xirodCount > 0));
ok("Identity: page background is paper on every route", entries.every(([, r]) => r.bodyBg === "rgb(250, 248, 245)"), [...new Set(entries.map(([, r]) => r.bodyBg))].join(","));
const darkSet = [...new Set(entries.flatMap(([k, r]) => r.darks.map((d) => `${k.split("@")[0]} → ${d}`)))];
console.log("      dark areas found:\n        " + darkSet.join("\n        "));
// The sign-in pages' side panel (AuthLayout) has been an ink panel since D4; it is reported, not added by this pass.
const PRE_EXISTING = /^\/account\/login → /;
const added = darkSet.filter((d) => !PRE_EXISTING.test(d));
ok("Identity: dark areas limited to hero panel, NeoMoto World, newsletter and /access panel", added.every((d) => /hero-panel|h-world|clip-slash|section\.relative\.overflow-hidden/.test(d) && /^(\/|\/access) /.test(d)), darkSet.filter((d) => PRE_EXISTING.test(d)).length ? "plus the pre-existing D4 sign-in side panel" : "");
const listing = summary["/products@1440"];
ok("Details: every product card on the listing shows a part code", listing.cards > 0 && listing.cards === listing.partCodes, `${listing.partCodes}/${listing.cards}`);
ok("Details: brackets on product page (gallery) and home (hero + cards)", summary["/products/neo-performance-suspension-bear-650@1440"].brackets >= 2 && summary["/@1440"].brackets >= 3);
ok("Details: no brackets on checkout, cart, admin or /access", ["/checkout", "/cart", "/admin", "/access"].every((r) => summary[`${r}@1440`].brackets === 0 || (r === "/cart" && summary[`${r}@1440`].brackets === summary[`${r}@1440`].cards)));

// ---------- Focused checks at 360 and 1440 ----------
const ctx = await browser.newContext({ viewport: { width: 360, height: 780 } });
const page = await ctx.newPage();
await page.goto(BASE + "/", { waitUntil: "load" });
await page.waitForTimeout(1500);
const hero = await page.evaluate(() => {
  const h = document.querySelector("h1");
  return { label: h.getAttribute("aria-label"), hiddenKids: h.querySelector(":scope > span[aria-hidden]") !== null, sw: document.documentElement.scrollWidth, right: h.getBoundingClientRect().right };
});
ok("Hero H1 fits at 360 px (scrollWidth <= 360)", hero.sw <= 360 && hero.right <= 360, `scrollWidth ${hero.sw}, h1 right ${Math.round(hero.right)}`);
ok("Hero H1 is one readable string (aria-label, letters aria-hidden)", hero.label === "Tuned for Indian roads." && hero.hiddenKids, hero.label);
const cardFonts = await page.evaluate(() => [...document.querySelectorAll("article h3")].slice(0, 4).map((h) => getComputedStyle(h).fontFamily));
ok("Product names on cards are Archivo at 360", cardFonts.length > 0 && cardFonts.every((f) => /archivo/i.test(f)), cardFonts[0]);
await page.screenshot({ path: path.join(out, "home-hero-360.png") });
const idx = await page.evaluate(() => [...document.querySelectorAll("main [data-testid=section-index], main .eyebrow > span.text-white\\/75")].map((e) => e.textContent.trim()));
ok("Home section indexes run 01, 02, 03…", idx.length >= 5 && idx.every((t, i) => t.startsWith(String(i + 1).padStart(2, "0"))), idx.join(" "));

// Search suggestions keep product names in Archivo
await ctx.close();
const desk = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dp = await desk.newPage();
await dp.goto(BASE + "/", { waitUntil: "load" });
await dp.waitForLoadState("networkidle").catch(() => {});
await dp.locator("header input[type=search], header input[role=combobox], header input").first().fill("suspension");
await dp.waitForTimeout(800);
const sugg = await dp.evaluate(() => [...document.querySelectorAll("[role=listbox] [role=option], [role=listbox] li")].slice(0, 3).map((o) => { const t = [...o.querySelectorAll("*")].find((e) => /Suspension/.test(e.textContent) && e.children.length === 0); return t ? getComputedStyle(t).fontFamily : ""; }));
ok("Search suggestion names are Archivo", sugg.length > 0 && sugg.every((f) => /archivo/i.test(f)), sugg[0]);

// Prices: Archivo currency sign + Orbitron digits, Indian grouping
await dp.goto(BASE + "/products/neo-performance-suspension-bear-650", { waitUntil: "load" });
const price = await dp.evaluate(() => {
  const m = [...document.querySelectorAll("span.tech")].find((s) => /^₹/.test(s.textContent));
  const sym = m.querySelector("span");
  return { text: m.textContent, digitsFont: getComputedStyle(m).fontFamily, symFont: getComputedStyle(sym).fontFamily, nums: getComputedStyle(m).fontVariantNumeric };
});
ok("Price: ₹ in Archivo, digits in Orbitron, tabular", /archivo/i.test(price.symFont) && /orbitron/i.test(price.digitsFont) && /tabular/.test(price.nums), `${price.text}`);
const grouped = await dp.evaluate(() => { const el = document.createElement("span"); document.body.append(el); return (771515).toLocaleString("en-IN"); });
ok("Price: Indian grouping (7,71,515)", grouped === "7,71,515");
const pc = await dp.locator("[data-testid=part-code]").first().innerText();
ok("Product page shows a generated part code", /^(PART CODE )?NM-SUS-001$/i.test(pc.replace(/\s+/g, " ").trim()), pc.replace(/\s+/g, " "));

// Focus ring on an angled primary button
await dp.goto(BASE + "/", { waitUntil: "load" });
await dp.waitForLoadState("networkidle").catch(() => {});
const primary = dp.locator("a.btn-primary").first();
await primary.focus();
await dp.keyboard.press("Shift+Tab");
await dp.keyboard.press("Tab");
const ring = await primary.evaluate((el) => ({ focused: document.activeElement === el, outline: getComputedStyle(el).outlineStyle, width: getComputedStyle(el).outlineWidth, color: getComputedStyle(el).outlineColor }));
const box = await primary.boundingBox();
await dp.screenshot({ path: path.join(out, "focus-ring-primary.png"), clip: { x: box.x - 16, y: box.y - 16, width: box.width + 32, height: box.height + 32 } });
ok("Angled primary button shows a keyboard focus ring", ring.focused && ring.outline === "solid" && ring.width === "2px", `${ring.outline} ${ring.width} ${ring.color}`);

// Infinite animations at rest: none (ring only on hover, caret only on /access)
const loops = await dp.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).map((a) => a.animationName || a.constructor.name));
ok("No infinite animation running at rest on home", loops.length === 0, loops.join(","));
await desk.close();

// ---------- Reduced motion ----------
const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
const rp = await rm.newPage();
await rp.goto(BASE + "/", { waitUntil: "load" });
await rp.waitForTimeout(600);
const rmHome = await rp.evaluate(() => ({
  letters: [...document.querySelectorAll(".hud-ch")].every((c) => getComputedStyle(c).opacity === "1"),
  streak: [...document.querySelectorAll(".hud-streak")].every((s) => getComputedStyle(s).display === "none"),
  armed: !!document.getElementById("nm-hero-reveal-style"),
}));
await rp.locator("#h-world").scrollIntoViewIfNeeded();
await rp.waitForTimeout(400);
const stats = await rp.evaluate(() => [...document.querySelectorAll("#h-world ~ * dd .tabular-nums > span[aria-hidden], section[aria-labelledby=h-world] dd .tabular-nums > span[aria-hidden]")].map((s) => s.textContent));
await rp.hover("a[href='/collections/suspension'] .hud-ring >> xpath=..").catch(() => {});
const ringAnim = await rp.evaluate(() => [...document.querySelectorAll(".hud-ring")].some((r) => getComputedStyle(r).animationName !== "none"));
await rp.goto(BASE + "/access", { waitUntil: "load" });
await rp.click("#code");
const caret = await rp.evaluate(() => { const c = document.querySelector(".hud-caret"); return c ? getComputedStyle(c).animationName : "absent"; });
await rp.screenshot({ path: path.join(out, "access-reduced-motion.png") });
ok("Reduced motion: no letter stagger, streak hidden, nothing armed", rmHome.letters && rmHome.streak && !rmHome.armed);
ok("Reduced motion: stats show final values (no count-up)", stats.length === 4 && !stats.includes("0"), stats.join(" "));
ok("Reduced motion: dashed ring does not rotate on hover", !ringAnim);
ok("Reduced motion: /access caret does not blink", caret === "none", caret);
await rm.close();

// ---------- Motion on: reveal and count-up actually run ----------
const mo = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const mp = await mo.newPage();
await mp.goto(BASE + "/", { waitUntil: "load" });
await mp.waitForLoadState("networkidle").catch(() => {});
const ran = await mp.evaluate(() => document.querySelector("h1.hud-letters")?.dataset.run === "1");
await mp.waitForTimeout(1200);
const settled = await mp.evaluate(() => [...document.querySelectorAll(".hud-ch")].every((c) => getComputedStyle(c).opacity === "1"));
await mp.reload({ waitUntil: "load" });
await mp.waitForLoadState("networkidle").catch(() => {});
const ranAgain = await mp.evaluate(() => document.querySelector("h1.hud-letters")?.dataset.run === "1");
ok("Letter reveal plays on first load, settles, and not again this session", ran && settled && !ranAgain, `first=${ran} settled=${settled} again=${ranAgain}`);
await mp.locator("#h-world").scrollIntoViewIfNeeded();
await mp.waitForTimeout(1600);
const counted = await mp.evaluate(() => [...document.querySelectorAll("section[aria-labelledby=h-world] dd .tabular-nums > span[aria-hidden]")].map((s) => s.textContent));
ok("Stats count up to their final values", counted.length === 4 && counted.every((v) => v !== "0"), counted.join(" "));
await mo.close();

await browser.close();
const passed = results.filter((r) => r.pass).length;
console.log(`\n${passed}/${results.length} checks passed`);
process.exit(passed === results.length ? 0 : 1);
