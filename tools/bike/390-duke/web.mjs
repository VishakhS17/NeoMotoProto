// node web.mjs "Colour" "Part,Part" view1 view2 ... : pictures of the real page, o/w_<view>.png
import { chromium } from "playwright"; import { writeFileSync } from "node:fs";
const [colour, parts, ...views] = process.argv.slice(2); const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1700, height: 1500 }, deviceScaleFactor: 2 }); p.on("pageerror", (e) => console.log("ERR", String(e))); await p.goto("http://localhost:3000/configurator/390-duke"); await p.locator('[data-bike-canvas][data-status="ready"]').waitFor({ timeout: 45000 });
const a = p.locator("aside"), c = p.locator("[data-bike-canvas]"), tag = process.env.TAG ?? "";
const card = async (n) => { const h = p.locator("aside h2 button").filter({ hasText: new RegExp(`^${n}`) }); if ((await h.getAttribute("aria-expanded")) !== "true") await h.click(); await p.waitForTimeout(250); };
const press = (n) => a.getByRole("button", { name: n, exact: true }).click();
if (colour) await press(colour);
for (const q of parts ? parts.split(";") : []) { const [k, n] = q.split(":"); await card(k); await press(n); }
await card("View");
for (const v of views) { const name = v; await press(name); let last = ""; for (let i = 0; i < 14; i++) { await p.waitForTimeout(350); const n = (await c.screenshot({ style: "header{visibility:hidden}" })).toString("base64"); if (n === last) break; last = n; } writeFileSync(`o/w_${tag}${name.toLowerCase().replace(/\W+/g, "-")}.png`, Buffer.from(last, "base64")); }
console.log("views", (await a.locator("button[aria-pressed]:visible").allTextContents()).join("|")); await b.close();
