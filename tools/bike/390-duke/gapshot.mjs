// node gapshot.mjs : the joint by the seat on the real page, from behind and above, both sides -> o/s_j*.png
import { chromium } from "playwright";
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const jobs = [[-330, 105], [-290, 85], [590, 105], [550, 85]];
await Promise.all(jobs.map(async ([dx, dy], i) => {
  const p = await b.newPage({ viewport: { width: 1700, height: 1300 } }); await p.goto("http://localhost:3000/configurator/390-duke"); const c = p.locator('[data-bike-canvas][data-status="ready"]'); await c.waitFor({ timeout: 60000 });
  const r = await c.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let k = 1; k <= 12; k++) await p.mouse.move(x + dx * k / 12, y + dy * k / 12); await p.mouse.up(); await p.waitForTimeout(1200);
  await c.screenshot({ path: `o/s_i${i}.png` });
  for (let k = 0; k < 4; k++) { await p.getByRole("button", { name: /zoom in/i }).click(); await p.waitForTimeout(300); } await p.waitForTimeout(1500); await c.screenshot({ path: `o/s_j${i}.png` }); await p.close(); }));
await b.close();
