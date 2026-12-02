// D3 mobile QA at 360 px: filter drawer and the product page sticky add-to-cart bar (viewport shots).
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE || "http://localhost:3000";
const out = path.join(process.cwd(), "screenshots", "d3", "qa");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 360, height: 780 } })).newPage();

await page.goto(`${BASE}/products`, { waitUntil: "load" });
await page.getByRole("button", { name: /^Filters/ }).click();
await page.getByRole("dialog").getByLabel("Exhaust").check();
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(out, "filter-drawer-360.png") });
const btn = await page.getByRole("dialog").getByRole("button", { name: /Show \d+ results/ }).textContent();
console.log("drawer footer:", btn);
await page.getByRole("dialog").getByRole("button", { name: /Show \d+ results/ }).click();
await page.waitForTimeout(300);
console.log("after drawer url:", page.url());

await page.goto(`${BASE}/products/neo-mx-exhaust-ktm`, { waitUntil: "load" });
const sticky = page.locator("div.fixed.bottom-0.z-40");
await page.waitForTimeout(300);
console.log("sticky hidden at top:", (await sticky.getAttribute("aria-hidden")) === "true");
await page.mouse.wheel(0, 1400);
await page.waitForTimeout(500);
console.log("sticky shown after scroll:", (await sticky.getAttribute("aria-hidden")) === "false");
await page.screenshot({ path: path.join(out, "pdp-sticky-360.png") });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log("pdp overflow px:", overflow);
await browser.close();
