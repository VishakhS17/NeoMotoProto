// Visual QA (CLAUDE.md rule 7): full-page screenshots at 360, 768 and 1440 px.
// Usage: node scripts/screenshots.mjs <phase> [/path ...]   (server must be running; BASE defaults to http://localhost:3000)
// STATE=.qa-state.json loads saved localStorage (demo orders, sign-in) so order and account pages render.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const [phase = "misc", ...paths] = process.argv.slice(2);
const routes = paths.length ? paths : ["/"];
const BASE = process.env.BASE || "http://localhost:3000";
const out = path.join(process.cwd(), "screenshots", phase);
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
for (const width of [360, 768, 1440]) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 780 : 900 }, deviceScaleFactor: 1, ...(process.env.STATE ? { storageState: process.env.STATE } : {}) });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  for (const route of routes) {
    await page.goto(BASE + route, { waitUntil: "load", timeout: 90000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    // Scroll through the page so lazy images load before the full-page capture.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.waitForTimeout(700);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const name = (route === "/" ? "home" : route.replace(/^\//, "").replace(/[/?=&]/g, "_")) + `-${width}.png`;
    await page.screenshot({ path: path.join(out, name), fullPage: true });
    console.log(`${name}${overflow > 0 ? `  ⚠ horizontal overflow ${overflow}px` : ""}`);
  }
  if (errors.length) console.log(`console errors @${width}:`, [...new Set(errors)].join(" | "));
  await ctx.close();
}
await browser.close();
