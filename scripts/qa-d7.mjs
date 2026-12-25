// d7 configurator preview: loads the 3D page, checks every control and saves screenshots.
// Usage: node scripts/qa-d7.mjs [baseUrl]
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://localhost:3000";
const out = "screenshots/d7-configurator";
let pass = 0, fail = 0;
const check = (name, ok, extra = "") => { if (ok) pass++; else fail++; console.log(`${ok ? "PASS" : "FAIL"} ${name} ${extra}`); };
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });

async function run(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${base}/demo/configurator`);
  const canvas = page.locator("[data-bike-canvas]");
  await page.locator('[data-bike-canvas][data-status="ready"]').waitFor({ timeout: 45000 });
  await page.waitForTimeout(700);
  const shot = async (n) => { await page.waitForTimeout(1500); await canvas.screenshot({ path: `${out}/${n}-${width}.png` }); };
  await page.screenshot({ path: `${out}/page-${width}.png`, fullPage: true });
  check(`${width} no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (width === 1440) {
    const pic = () => canvas.screenshot();
    for (const v of ["Left", "Right", "Front", "Rear", "Dials", "Headlight", "Front wheel", "Exhaust", "Three-quarter"]) {
      await page.getByRole("button", { name: v, exact: true }).click();
      await shot(`view-${v.toLowerCase().replace(" ", "-")}`);
    }
    await page.getByRole("button", { name: "Halogen", exact: true }).click(); await shot("headlight-halogen");
    const halogen = await pic();
    await page.getByRole("button", { name: "LED", exact: true }).click(); await shot("headlight-led");
    check("headlight swaps between halogen and LED", !halogen.equals(await pic()));
    await page.getByRole("button", { name: "Three-quarter", exact: true }).click(); await page.waitForTimeout(1500);
    for (const p of ["Headlight", "Silencers", "Header pipes", "Wheels"]) {
      const a = await pic();
      await page.getByRole("checkbox", { name: new RegExp(p) }).uncheck(); await page.waitForTimeout(250);
      check(`${p} can be removed`, !a.equals(await pic()));
    }
    await shot("bare");
    for (const p of ["Headlight", "Silencers", "Header pipes", "Wheels"]) await page.getByRole("checkbox", { name: new RegExp(p) }).check();
    await page.getByRole("button", { name: "Pull apart" }).click(); await shot("apart");
    await page.getByRole("button", { name: "Pull apart" }).click(); await page.waitForTimeout(1200);
    const b = await pic(); const r = await canvas.boundingBox();
    await page.mouse.move(r.x + 400, r.y + 300); await page.mouse.down(); await page.mouse.move(r.x + 650, r.y + 300, { steps: 6 }); await page.mouse.up();
    check("drag turns the bike", !b.equals(await pic()));
  }
  check(`${width} no console errors`, errors.length === 0, errors.slice(0, 3).join(" | "));
  await page.close();
}
await Promise.all([run(360, 780), run(768, 1024), run(1440, 900)]);
await browser.close();
console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
