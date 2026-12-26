// node lampcheck.mjs: the Duke headlight on the real page, day off, day lit, night low, night high
import { chromium } from "playwright";
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const shots = { day: [], daylit: ["Lights on"], low: ["Lights on", "Indicators off", "Night"], high: ["Lights on", "Indicators off", "High beam", "Night"] };
await Promise.all(Object.entries(shots).map(async ([n, keys]) => { const p = await b.newPage({ viewport: { width: 1440, height: 1500 }, deviceScaleFactor: 1.4 }); await p.goto("http://localhost:3000/configurator/390-duke"); const c = p.locator('[data-bike-canvas][data-status="ready"]'); await c.waitFor({ timeout: 60000 });
  const go = async (card, keys) => { const h = p.locator("aside h2 button").filter({ hasText: new RegExp(`^${card}`) }); if ((await h.getAttribute("aria-expanded")) !== "true") await h.click(); for (const k of keys) await p.locator("aside").getByRole("button", { name: k, exact: true }).click(); };
  if (keys.length) await go("Lights", keys); await go("View", ["Headlight"]); await p.waitForTimeout(3500); await c.screenshot({ path: `o/s_L${n}.png`, style: "header{visibility:hidden}" }); }));
await b.close();
