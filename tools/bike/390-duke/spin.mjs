// node spin.mjs TAG dx,dy[,zoom] ... : drag the real page's bike round from the three-quarter view and photograph it
import { chromium } from "playwright"; const [tag, ...moves] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
await Promise.all(moves.map(async (m, i) => { const [dx, dy, z = 0] = m.split(",").map(Number); const p = await b.newPage({ viewport: { width: 1700, height: 1300 }, deviceScaleFactor: 1.5 }); await p.goto("http://localhost:3000/configurator/390-duke"); const c = p.locator('[data-bike-canvas][data-status="ready"]'); await c.waitFor({ timeout: 60000 }); await p.waitForTimeout(1500);
  const r = await c.boundingBox(); const x = r.x + r.width / 2, y = r.y + r.height / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let k = 1; k <= 12; k++) await p.mouse.move(x + dx * k / 12, y + dy * k / 12); await p.mouse.up(); for (let k = 0; k < z; k++) { await p.getByRole("button", { name: /zoom in/i }).click(); await p.waitForTimeout(250); } await p.waitForTimeout(2500); await c.screenshot({ path: `o/s_${tag}${i}.png` }); }));
await b.close();
