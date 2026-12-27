// node tailshot.mjs : the tail on the real page. Lights off, running, braking, by day and night, plus the tail accessories -> o/s_t*.png
import { chromium } from "playwright";
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const L = (...x) => x.map((t) => ["Lights", t]);
const jobs = [
  ["off", L("Lights off")], ["run", L("Lights on", "Indicators off")], ["brake", L("Lights on", "Indicators off", "Braking")],
  ["nrun", L("Lights on", "Indicators off", "Night")], ["nbrake", L("Lights on", "Indicators off", "Night", "Braking")], ["nfar", L("Lights on", "Night", "Braking"), "Rear"],
];
if (process.argv[2] === "acc") jobs.splice(0, 9, ...[["cover", "Seat and tail", "Pillion seat cover"], ["ergo", "Seat and tail", "Ergo pillion seat"], ["grab", "Seat and tail", "Grab handles"], ["rack", "Luggage", "Top case carrier"], ["case", "Luggage", "Top case and carrier"], ["bag", "Luggage", "Pillion seat bag"]].map(([n, c, t]) => [n, [[c, t]], null]));
if (process.argv[2] === "side") jobs.splice(0, 9, ...["orange", "blue"].flatMap((n, i) => ["Left", "Right", "Tail light"].map((v) => [n + v.slice(0, 1), i ? [["Exterior", "Atlantic Blue \\(2024"]] : [], v])));
const errs = []; const A = (t) => [["Luggage", t]];
const one = async ([name, steps, view = "Tail light"]) => {
  const p = await b.newPage({ viewport: { width: 1700, height: 1200 } }); p.on("console", (m) => m.type() === "error" && errs.push(m.text())); p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto("http://localhost:3000/configurator/390-duke"); const c = p.locator('[data-bike-canvas][data-status="ready"]'); await c.waitFor({ timeout: 60000 });
  for (const [card, label] of [...steps, ...(view ? [["View", view]] : [])]) { const btn = p.getByRole("button", { name: new RegExp("^" + label) }).first(); if (!(await btn.isVisible().catch(() => false))) await p.locator("aside button").filter({ hasText: new RegExp("^" + card) }).first().click(); await btn.click({ timeout: 8000 }); }
   await p.waitForTimeout(3000); await c.screenshot({ path: `o/s_t${name}.png` }); await p.close(); };
for (let s = 0; s < jobs.length; s += 3) await Promise.all(jobs.slice(s, s + 3).map(one));
await b.close(); console.log("done", errs.length, errs.slice(0, 3));
