// node engshot.mjs [acc|col] : the engine on the real page -> o/s_n*.png. Drag from the engine view for other angles
import { chromium } from "playwright";
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
let jobs = [["r", [], "Engine"], ["rs", [], "Engine", 60, 0, 1], ["rb", [], "Engine", 190, -20, 0], ["l", [], "Engine", 640, 0, 0], ["lf", [], "Engine", 800, 0, 0], ["lb", [], "Engine", 480, -20, 0]];
if (process.argv[2] === "quick") jobs = [["r", [], "Engine", 0, 0, 1], ["f", [], "Engine", -70, -10, 1], ["l", [], "Engine", 480, -10, 1]];
if (process.argv[2] === "acc") jobs = [["clutch", [["Protection", "Clutch cover"]], null], ["ign", [["Protection", "Ignition cover"]], null], ["bars", [["Protection", "Crash bars, orange"]], null], ["grille", [["Protection", "Radiator grille"]], null], ["caps", [["Trim", "Orange caps"]], null], ["cover", [["Exhaust", "Forged carbon"]], null]];
if (process.argv[2] === "heel") jobs = [["h1", [], "Engine"], ["h2", [], "Engine", -90, 10], ["h3", [], "Engine", 110, 50], ["h4", [], "Engine", 640, 0], ["h5", [], "Engine", 520, 40]];
if (process.argv[2] === "nose") jobs = [["k1", [], "Left", 0, 0, 2], ["k2", [], "Left", 60, 30, 2], ["k3", [], "Left", -90, 40, 2], ["k4", [], "Right", 0, 0, 2], ["k5", [], "Right", -60, 20, 2], ["k6", [], "Right", 90, 30, 2]];
if (process.argv[2] === "col") jobs = [1, 2, 3, 4].map((k) => ["c" + k, [], "Engine", 0, 0, 0, k]).concat([["whole", [], "Right"], ["wholel", [], "Left"]]);
const errs = [];
const one = async ([name, steps, view, dx = 0, dy = 0, z = 0, col = 0]) => {
  const p = await b.newPage({ viewport: { width: 1700, height: 1200 }, deviceScaleFactor: ["heel", "nose"].includes(process.argv[2]) ? 2.5 : 1 }); p.on("console", (m) => m.type() === "error" && errs.push(m.text())); p.on("pageerror", (e) => errs.push(String(e)));
  try {
    await p.goto("http://localhost:3000/configurator/390-duke"); const c = p.locator('[data-bike-canvas][data-status="ready"]'); await c.waitFor({ timeout: 60000 });
    if (col) { const l = p.locator("aside section").first().locator("[aria-pressed]"); if (!(await l.count())) await p.locator("aside button").first().click(); await l.nth(col).click(); await p.waitForTimeout(1200); }
    for (const [card, label] of [...steps, ...(view ? [["View", view]] : [])]) {
      let btn = p.getByRole("button", { name: new RegExp("^" + label) }).first(); const cards = p.locator("aside button[aria-expanded]"); 
      if (!(await btn.isVisible().catch(() => false))) for (let i = 0; i < (await cards.count()) && !(await btn.isVisible().catch(() => false)); i++) if ((await cards.nth(i).getAttribute("aria-expanded")) === "false") { await cards.nth(i).click(); await p.waitForTimeout(350); }
      await btn.click({ timeout: 8000 });
    }
    await p.waitForTimeout(2200); const r = await c.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    if (dx || dy) { await p.mouse.move(x, y); await p.mouse.down(); for (let k = 1; k <= 12; k++) await p.mouse.move(x + dx * k / 12, y + dy * k / 12); await p.mouse.up(); }
    for (let k = 0; k < z; k++) { await p.getByRole("button", { name: /zoom in/i }).click(); await p.waitForTimeout(250); }
    await p.waitForTimeout(1500); await c.screenshot({ path: `o/s_n${name}.png` });
  } catch (e) { console.log(name, String(e).slice(0, 200)); }
  await p.close(); };
for (let s = 0; s < jobs.length; s += 3) await Promise.all(jobs.slice(s, s + 3).map(one));
await b.close(); console.log("done", errs.length, errs.slice(0, 3));
