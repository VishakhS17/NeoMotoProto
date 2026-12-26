// node tshot.mjs : the tank on the real page. Three views in orange, then one view in every other colour -> o/s_k*.png
import { chromium } from "playwright";
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const jobs = [[0, 250, 150, 1], [0, -250, 150, 1], [0, 560, 200, 1], [0, 420, 130, 2], [1, 420, 130, 1], [2, 420, 130, 1], [3, 420, 130, 1], [4, 420, 130, 1]];
const one = async ([col, dx, dy, z], i) => {
  const p = await b.newPage({ viewport: { width: 1700, height: 1300 } }); await p.goto("http://localhost:3000/configurator/390-duke"); const c = p.locator('[data-bike-canvas][data-status="ready"]'); await c.waitFor({ timeout: 60000 });
  if (col) { const l = p.locator("aside section").first().locator("[aria-pressed]"); if (!(await l.count())) await p.locator("aside button").first().click(); await l.nth(col).click(); await p.waitForTimeout(1500); }
  const r = await c.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let k = 1; k <= 12; k++) await p.mouse.move(x + dx * k / 12, y + dy * k / 12); await p.mouse.up();
  for (let k = 0; k < z; k++) { await p.getByRole("button", { name: /zoom in/i }).click(); await p.waitForTimeout(250); } await p.waitForTimeout(2000); await c.screenshot({ path: `o/s_k${i}.png` }); console.log(i, await c.getAttribute("aria-label")); await p.close(); };
for (let s = 0; s < jobs.length; s += 4) await Promise.all(jobs.slice(s, s + 4).map((j, k) => one(j, s + k)));
await b.close();
