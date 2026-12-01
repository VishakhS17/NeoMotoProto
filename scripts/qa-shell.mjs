// Interaction QA for the site shell and home (phase d2). Server must be running.
// Usage: node scripts/qa-shell.mjs [outDir]   (BASE defaults to http://localhost:3000)
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE || "http://localhost:3000";
const out = path.join(process.cwd(), process.argv[2] || "screenshots/d2");
fs.mkdirSync(out, { recursive: true });
const shot = (p, name) => p.screenshot({ path: path.join(out, name) });
const log = (...a) => console.log(...a);

const browser = await chromium.launch();

async function overflowers(page) {
  return page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    return [...document.querySelectorAll("body *")]
      .filter((e) => e.getBoundingClientRect().right > w + 1 && getComputedStyle(e).position !== "fixed")
      .filter((e) => !e.closest("[aria-roledescription=carousel]") && !e.closest("[aria-hidden=true]"))
      .slice(0, 6)
      .map((e) => `${e.tagName}.${String(e.className).slice(0, 70)} right=${Math.round(e.getBoundingClientRect().right)}`);
  });
}

// ---- Mobile 360 ----
{
  const ctx = await browser.newContext({ viewport: { width: 360, height: 780 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" }).then(() => page.waitForTimeout(1500));
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  log("360 horizontal overflow:", sw, (await overflowers(page)).join("\n  "));
  await shot(page, "qa-360-top.png");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.waitForTimeout(400);
  await shot(page, "qa-360-drawer.png");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.keyboard.type("exhaust");
  await page.waitForTimeout(300);
  await shot(page, "qa-360-search.png");
  await ctx.close();
}

// ---- Desktop 1440 ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" }).then(() => page.waitForTimeout(1500));
  await page.getByRole("button", { name: "Categories" }).hover();
  await page.waitForTimeout(400);
  await shot(page, "qa-1440-megamenu.png");
  await page.mouse.move(700, 600);
  await page.getByRole("combobox", { name: "Search products" }).first().click();
  await page.keyboard.type("suspension");
  await page.waitForTimeout(300);
  await shot(page, "qa-1440-search.png");
  await page.keyboard.press("Escape");

  const priceBefore = await page.locator("main .nums").first().innerText();
  await page.getByRole("button", { name: /currency INR/ }).click();
  await page.waitForTimeout(200);
  await shot(page, "qa-1440-region.png");
  await page.getByRole("button", { name: /USD/ }).first().click();
  await page.waitForTimeout(300);
  const priceAfter = await page.locator("main .nums").first().innerText();
  log("price before/after USD:", JSON.stringify(priceBefore), "->", JSON.stringify(priceAfter));
  const bar = await page.locator("header").first().evaluate(() => document.querySelector(".bg-ink")?.textContent);
  log("announcement:", bar?.slice(0, 80));
  await page.keyboard.press("Escape");
  await page.reload({ waitUntil: "load" }).then(() => page.waitForTimeout(1500));
  await page.waitForTimeout(300);
  log("after reload persisted:", JSON.stringify(await page.locator("main .nums").first().innerText()));
  await shot(page, "qa-1440-usd.png");

  const wa = await page.getByRole("link", { name: "Chat with Neomoto on WhatsApp" }).getAttribute("href");
  log("WhatsApp href:", wa);

  // Add to cart -> drawer
  await page.getByRole("button", { name: /^Add .* to cart$/ }).nth(2).click();
  await page.waitForTimeout(500);
  await shot(page, "qa-1440-cart.png");
  await ctx.close();
}
await browser.close();
