// node headspin.mjs TAG dx,dy ... : start from the page's own Headlight view, then drag round
import { chromium } from "playwright"; const [tag, ...moves] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
await Promise.all(moves.map(async (m, i) => { const [dx, dy] = m.split(",").map(Number); const p = await b.newPage({ viewport: { width: 1700, height: 1300 }, deviceScaleFactor: 1.2 }); await p.goto("http://localhost:3000/configurator/390-duke"); const c = p.locator('[data-bike-canvas][data-status="ready"]'); await c.waitFor({ timeout: 60000 });
  await p.locator("aside h2 button").filter({ hasText: /^View/ }).click(); await p.locator("aside").getByRole("button", { name: "Headlight", exact: true }).click(); await p.waitForTimeout(2500); await c.scrollIntoViewIfNeeded();
  const r = await c.boundingBox(); const x = r.x + r.width / 2, y = Math.min(1200, Math.max(120, r.y + r.height / 2)); await p.mouse.move(x, y); await p.mouse.down(); for (let k = 1; k <= 12; k++) await p.mouse.move(x + dx * k / 12, y + dy * k / 12); await p.mouse.up(); await p.waitForTimeout(2500); await c.screenshot({ path: `o/s_${tag}${i}.png`, style: "header{visibility:hidden}" }); }));
await b.close();
