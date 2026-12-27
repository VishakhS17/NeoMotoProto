// node lipshot.mjs : the lamp's top edge, zoomed in on the page, off and braking -> o/s_l*.png
import { chromium } from "playwright";
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
await Promise.all([["off", 0], ["on", 0], ["up", 130]].map(async ([n, dy]) => {
  const p = await b.newPage({ viewport: { width: 1700, height: 1200 }, deviceScaleFactor: 2 }); await p.goto("http://localhost:3000/configurator/390-duke"); const c = p.locator('[data-bike-canvas][data-status="ready"]'); await c.waitFor({ timeout: 60000 });
  if (n === "on") { await p.locator("aside button").filter({ hasText: /^Lights/ }).first().click(); await p.getByRole("button", { name: "Lights on" }).click(); await p.getByRole("button", { name: "Indicators off" }).click(); await p.getByRole("button", { name: "Braking" }).click(); }
  await p.locator("aside button").filter({ hasText: /^View/ }).first().click(); await p.getByRole("button", { name: "Tail light", exact: true }).click(); await p.waitForTimeout(2500);
  const r = await c.boundingBox(); if (dy) { await p.mouse.move(r.x + 400, r.y + 300); await p.mouse.down(); for (let k = 1; k < 9; k++) await p.mouse.move(r.x + 400, r.y + 300 + dy * k / 8); await p.mouse.up(); await p.waitForTimeout(1500); }
  await p.screenshot({ path: `o/s_l${n}.png`, clip: { x: r.x + r.width * .33, y: r.y + r.height * (dy ? .2 : .26), width: r.width * .36, height: r.height * .34 } }); await p.close(); }));
await b.close();
