// Reference capture (research only, output gitignored): screenshots of neomoto.in and
// slickshop.in at 1440 and 390 px, plus Neomoto brand colours/fonts and logo candidates.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REF = path.join(ROOT, "reference");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = [];

const browser = await chromium.launch();
const ctx = await browser.newContext({
  userAgent:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36",
});
const page = await ctx.newPage();

async function shoot(site, name, url) {
  for (const w of [1440, 390]) {
    try {
      await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 });
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
      await sleep(4000);
      // scroll to trigger lazy content, then back
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
        window.scrollTo(0, 0);
      });
      await sleep(1500);
      const file = path.join(REF, site, `${name}-${w}.png`);
      await page.screenshot({ path: file, fullPage: true });
      log.push(`ok ${site} ${name} ${w}: ${url}`);
    } catch (e) {
      log.push(`FAIL ${site} ${name} ${w}: ${url} — ${e.message.split("\n")[0]}`);
    }
  }
}

// --- Neomoto
await shoot("neomoto", "home", "https://www.neomoto.in/");
const brand = await page.evaluate(() => {
  const count = (arr) => Object.entries(arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]).slice(0, 15);
  const els = [...document.querySelectorAll("body *")].slice(0, 4000);
  const fonts = [], colors = [], bgs = [];
  for (const el of els) {
    const cs = getComputedStyle(el);
    if (el.childNodes.length && el.textContent.trim()) { fonts.push(cs.fontFamily.split(",")[0].trim()); colors.push(cs.color); }
    if (cs.backgroundColor !== "rgba(0, 0, 0, 0)") bgs.push(cs.backgroundColor);
  }
  const imgs = [...document.querySelectorAll("header img, img")].slice(0, 12).map((i) => ({ src: i.currentSrc || i.src, alt: i.alt, w: i.naturalWidth, h: i.naturalHeight, top: i.getBoundingClientRect().top }));
  const navText = [...document.querySelectorAll("header a, nav a")].map((a) => a.textContent.trim()).filter(Boolean).slice(0, 40);
  return { fonts: count(fonts), colors: count(colors), bgs: count(bgs), imgs, navText, title: document.title };
});
fs.writeFileSync(path.join(REF, "neomoto", "brand-extract.json"), JSON.stringify(brand, null, 2));
await shoot("neomoto", "collection", "https://www.neomoto.in/category/all-products");
await shoot("neomoto", "product", "https://www.neomoto.in/product-page/neo-performance-suspension-bear-650");

// --- slickshop (patterns only)
await shoot("slickshop", "home", "https://slickshop.in/");
let links = { collection: null, product: null };
try {
  links = await page.evaluate(() => {
    const hrefs = [...document.querySelectorAll("a[href]")].map((a) => a.href);
    return {
      collection: hrefs.find((h) => /\/collections\/[^/?#]+$/.test(h) && !/all$/.test(h)) || null,
      product: hrefs.find((h) => /\/products\/[^/?#]+/.test(h)) || null,
    };
  });
} catch {}
if (links.collection) await shoot("slickshop", "collection", links.collection); else log.push("FAIL slickshop collection: no link found");
if (links.product) await shoot("slickshop", "product", links.product); else log.push("FAIL slickshop product: no link found");

await browser.close();
fs.writeFileSync(path.join(REF, "capture-log.txt"), log.join("\n") + "\n");
console.log(log.join("\n"));
console.log(JSON.stringify(brand, null, 1).slice(0, 3000));
