// d7 configurator preview: loads the 3D page, checks every control and saves screenshots.
// Usage: node scripts/qa-d7.mjs [baseUrl]
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
import sharp from "sharp";
const base = process.argv[2] ?? "http://localhost:3000";
const out = "screenshots/d7-configurator";
let pass = 0, fail = 0;
const check = (name, ok, extra = "") => { if (ok) pass++; else fail++; console.log(`${ok ? "PASS" : "FAIL"} ${name} ${extra}`); };
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });

// Windows now and then locks a picture that is being replaced. Take it in memory, then try the save a few times.
{
  const page = await browser.newPage();
  for (const proto of [Object.getPrototypeOf(page), Object.getPrototypeOf(page.locator("body"))]) {
    const take = proto.screenshot;
    proto.screenshot = async function ({ path, ...options } = {}) {
      const picture = await take.call(this, { caret: "initial", ...options }); // hiding the caret edits the page, which React then reports
      for (let i = 0; path; i++) {
        try { save(path, picture); break; } catch (e) { if (i === 9) throw e; await new Promise((r) => setTimeout(r, 300)); }
      }
      return picture;
    };
  }
  await page.close();
}

// Pictures of the bike only: without this the sticky site header would cover the top of them.
const plain = (loc) => { const take = loc.screenshot.bind(loc); loc.screenshot = (o = {}) => take({ ...o, style: "header{visibility:hidden}" }); return loc; };

// The options sit in cards and one is open at a time, so open the right card before pressing something in it.
// Windows sometimes holds a picture for a moment, so a failed write is tried again.
const save = (path, data) => { for (let i = 0; ; i++) try { return writeFileSync(path, data); } catch (e) { if (i === 20) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } };
const CARDS = { "Exterior colours": null, Wheels: ['Stock 18" spokes', 'Silver 18" spokes', 'OEM 18" alloys'], Seat: ["Single seat", "Touring seat", "Touring seat, 120th Anniversary"], Headlight: ["LED", "Halogen"], Mirrors: ["Stock mirrors", "Bar-end mirrors"], Windshield: ["No windshield", "Flyscreen"], Protection: ["Crash guard", "Crash guard, black", "Crash guard, chrome", "Sump guard", "Sump guard, black"], Lights: ["Lights on", "Lights off", "Low beam", "High beam", "Indicators on", "Indicators off", "Day", "Night"], "Parts shown": ["Pull apart", "Turntable"], View: ["Left", "Right", "Front", "Rear", "Dials", "Headlight", "Front wheel", "Exhaust", "Three-quarter"] };
const heading = (page, card) => page.locator("aside h2 button").filter({ hasText: new RegExp(`^${card}`) });
const openCard = async (page, card) => { const h = heading(page, card); if ((await h.getAttribute("aria-expanded")) !== "true") await h.click(); };
const pressIn = async (page, name) => { await openCard(page, Object.keys(CARDS).find((c) => CARDS[c]?.includes(name)) ?? "Exterior colours"); await page.locator("aside").getByRole("button", { name, exact: true }).click(); };

async function run(width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${base}/configurator`);
  const canvas = plain(page.locator("[data-bike-canvas]"));
  await page.locator('[data-bike-canvas][data-status="ready"]').waitFor({ timeout: 45000 });
  await page.waitForTimeout(700);
  const shot = async (n) => { await page.waitForTimeout(1500); await canvas.screenshot({ path: `${out}/${n}-${width}.png` }); };
  await page.screenshot({ path: `${out}/page-${width}.png`, fullPage: true });
  check(`${width} no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const state = () => page.locator("aside h2 button").evaluateAll((l) => l.map((e) => e.getAttribute("aria-expanded") === "true" ? 1 : 0).join(""));
  const first = await state(), jumps = [], opened = [];
  for (const card of ["Wheels", "Seat", "Headlight", "Mirrors", "Windshield", "Protection", "Lights", "Parts shown", "View"]) {
    const h = heading(page, card); await h.scrollIntoViewIfNeeded(); const y = (await h.boundingBox()).y; await h.click(); await page.waitForTimeout(150);
    jumps.push(Math.round(Math.abs((await h.boundingBox()).y - y))); opened.push(await state());
    await page.locator("aside").screenshot({ path: `${out}/card-${card.toLowerCase().replace(" ", "-")}-${width}.png`, style: "header,a[href*='wa.me']{visibility:hidden}" });
  }
  await heading(page, "View").click(); const closed = await state();
  check(`${width} every card opens on its own and closes`, [first, ...opened, closed].join() === [...Array(10).keys()].map((i) => "0".repeat(i) + "1" + "0".repeat(9 - i)).concat("0000000000").join(), [first, ...opened, closed].join());
  // On desktop the page is too short to scroll, so there the headings simply move up.
  if (width < 1024) check(`${width} pressed heading stays put`, Math.max(...jumps) <= 2, jumps.join());
  await openCard(page, "Exterior colours");
  if (width === 1440) {
    const pic = () => canvas.screenshot();
    for (const v of ["Left", "Right", "Front", "Rear", "Dials", "Headlight", "Front wheel", "Exhaust", "Three-quarter"]) {
      await pressIn(page, v);
      await shot(`view-${v.toLowerCase().replace(" ", "-")}`);
    }
    // The stock tank must be red from a distance: a texture fault once turned it black and nothing else noticed.
    const { data, info } = await sharp(await pic()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let red = 0;
    for (let i = 0; i < data.length; i += info.channels) if (data[i] > 120 && data[i + 1] < 90 && data[i + 2] < 90) red++;
    const share = (red / (info.width * info.height)) * 100; // a share, so it holds whatever the panel width
    check("red tank is red", share > 1.25, `${share.toFixed(2)}% red`);
    // Longest card open, page scrolled until the last heading is on screen.
    await openCard(page, "Parts shown"); await heading(page, "View").evaluate((e) => scrollBy({ top: e.getBoundingClientRect().bottom - innerHeight + 20, behavior: "instant" })); await page.waitForTimeout(400);
    const box = await canvas.boundingBox(); const bar = await page.evaluate(() => document.querySelector("header").getBoundingClientRect().bottom);
    check("bike stays in view beside the options", box.y >= bar - 1 && box.y + box.height * 0.8 < 900, `top ${Math.round(box.y)}, header ends ${Math.round(bar)}`);
    await pressIn(page, "Halogen"); await shot("headlight-halogen");
    const halogen = await pic();
    await pressIn(page, "LED"); await shot("headlight-led");
    check("headlight swaps between halogen and LED", !halogen.equals(await pic()));
    await pressIn(page, "Three-quarter"); await page.waitForTimeout(1500);
    await openCard(page, "Parts shown");
    for (const p of ["Headlight", "Silencers", "Header pipes", "Wheels"]) {
      const a = await pic();
      await page.getByRole("checkbox", { name: new RegExp(p) }).uncheck(); await page.waitForTimeout(250);
      check(`${p} can be removed`, !a.equals(await pic()));
    }
    await shot("bare");
    for (const p of ["Headlight", "Silencers", "Header pipes", "Wheels"]) await page.getByRole("checkbox", { name: new RegExp(p) }).check();
    await pressIn(page, "Pull apart"); await shot("apart");
    await pressIn(page, "Pull apart"); await page.waitForTimeout(1200);
    const b = await pic(); const r = await canvas.boundingBox();
    await page.mouse.move(r.x + 400, r.y + 300); await page.mouse.down(); await page.mouse.move(r.x + 650, r.y + 300, { steps: 6 }); await page.mouse.up();
    check("drag turns the bike", !b.equals(await pic()));
  }
  check(`${width} no console errors`, errors.length === 0, errors.slice(0, 3).join(" | "));
  await page.close();
}
// Every colour with every seat. The 24 pictures must all differ, or an option is not wired up.
async function options() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${base}/configurator`);
  await page.locator('[data-bike-canvas][data-status="ready"]').waitFor({ timeout: 45000 });
  const canvas = plain(page.locator("[data-bike-canvas]"));
  const press = (name) => pressIn(page, name);
  const colours = await page.locator("aside section").first().locator("[aria-pressed]").evaluateAll((l) => l.map((e) => e.getAttribute("aria-label")));
  check("12 colours offered", colours.length === 12, colours.join(", "));
  check("starts on Rocker Red with the single seat", (await page.locator('aside [aria-label][aria-pressed="true"]').evaluateAll((l) => l.map((e) => e.getAttribute("aria-label")))).join() === 'Rocker Red,Stock 18" spokes,Single seat,LED,Stock mirrors,No windshield');
  const seen = new Set();
  for (const seat of ["Single seat", "Touring seat"]) {
    await press(seat);
    await page.waitForTimeout(1500);
    for (const colour of colours) {
      await press(colour);
      await page.waitForTimeout(150);
      const pic = await canvas.screenshot({ path: `${out}/colour-${colour.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${seat.split(" ")[0].toLowerCase()}.png` });
      seen.add(pic.toString("base64"));
      if (!(await canvas.getAttribute("aria-label")).endsWith(colour)) errors.push(`label does not say ${colour}`);
    }
  }
  check("all 24 colour and seat combinations look different", seen.size === 24, `${seen.size}/24`);
  await press("Rocker Red");
  for (let i = 0; i < 4; i++) { await press("Single seat"); await page.waitForTimeout(700); } // let the camera settle fully
  // Share of pixels that clearly differ. The camera eases a hair closer on every click, so exact equality is not expected.
  const differ = (a, b) => page.evaluate(async (pair) => {
    const [p, q] = await Promise.all(pair.map(async (s) => {
      const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob());
      const g = new OffscreenCanvas(img.width, img.height).getContext("2d");
      g.drawImage(img, 0, 0);
      return g.getImageData(0, 0, img.width, img.height).data;
    }));
    let n = 0;
    for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 90) n++;
    return (n / (p.length / 4)) * 100;
  }, [a.toString("base64"), b.toString("base64")]);
  const single = await canvas.screenshot();
  await press("Touring seat"); await page.waitForTimeout(700);
  const bench = await canvas.screenshot();
  await press("Single seat"); await page.waitForTimeout(700);
  const swapped = await differ(single, bench);
  const back = await differ(single, await canvas.screenshot());
  check("touring seat switches on and off", swapped > 1 && back < 0.15, `changed ${swapped.toFixed(2)}% then back to ${back.toFixed(3)}%`);
  // The camera can still be gliding on a busy computer: wait until two pictures in a row are the same.
  const settled = async () => { let last = ""; for (let i = 0; i < 30; i++) { await page.waitForTimeout(350); const next = (await canvas.screenshot()).toString("base64"); if (next === last) return; last = next; } };
  // Wheels follow the colour until the visitor picks a pair. After that the pick stays.
  const wheels = () => page.locator('aside img[src*="wheels-"]').evaluateAll((l) => l.map((e) => e.closest("button")).filter((e) => e.getAttribute("aria-pressed") === "true").map((e) => e.getAttribute("aria-label")).join());
  const spokes = 'Stock 18" spokes', alloys = 'OEM 18" alloys', chosen = [];
  for (const colour of ["Rocker Red", "Apex Grey", "Slipstream Blue", "120th Anniversary"]) { await press(colour); chosen.push(await wheels()); }
  check("each colour starts on its factory wheels", chosen.join() === [spokes, alloys, alloys, spokes].join(), chosen.join());
  await press("Rocker Red"); await press(spokes); await settled();
  const spoked = await canvas.screenshot({ path: `${out}/wheels-spokes-1440.png` });
  await press(alloys); await settled();
  const cast = await canvas.screenshot({ path: `${out}/wheels-alloys-1440.png` });
  await press(spokes); await settled();
  const toAlloy = await differ(spoked, cast), toSpokes = await differ(spoked, await canvas.screenshot());
  check("wheels switch between spokes and alloys", toAlloy > 0.5 && toSpokes < 0.15, `changed ${toAlloy.toFixed(2)}% then back to ${toSpokes.toFixed(3)}%`);
  for (const [black, silver] of [[spokes, 'Silver 18" spokes']]) {
    await press(black); await page.waitForTimeout(400); const a = await canvas.screenshot();
    await press(silver); await page.waitForTimeout(400); const b = await canvas.screenshot({ path: `${out}/wheels-${silver.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-1440.png` });
    await press(black); await page.waitForTimeout(400);
    const there = await differ(a, b), back2 = await differ(a, await canvas.screenshot());
    check(`${silver} switch on and off`, there > 0.5 && back2 < 0.15, `changed ${there.toFixed(2)}% then back to ${back2.toFixed(3)}%`);
  }
  await press(spokes);
  await press("Apex Grey"); const kept = await wheels();
  await press(alloys); await press("Black Magic");
  check("a picked wheel stays when the colour changes", kept === spokes && (await wheels()) === alloys, `${kept}, ${await wheels()}`);
  // The brown touring seat belongs to the 120th Anniversary alone.
  const seatsOn = {};
  for (const colour of colours) { await press(colour); await openCard(page, "Seat"); seatsOn[colour] = (await page.locator('aside img[src*="seat-"]').evaluateAll((l) => l.map((e) => e.closest("button").getAttribute("aria-label")))).join(" + "); }
  const wrong = colours.filter((c) => seatsOn[c] !== (c === "120th Anniversary" ? "Single seat + Touring seat, 120th Anniversary" : "Single seat + Touring seat"));
  check("brown touring seat only on the 120th Anniversary", wrong.length === 0, wrong.map((c) => `${c}: ${seatsOn[c]}`).join("; ") || seatsOn["120th Anniversary"]);
  await press("120th Anniversary"); await press("Touring seat, 120th Anniversary"); await settled();
  const seatColour = async ([x, y, w, h] = [0.59, 0.365, 0.09, 0.02]) => { const { width, height } = await sharp(await canvas.screenshot()).metadata(); const part = await sharp(await canvas.screenshot()).extract({ left: Math.round(width * x), top: Math.round(height * y), width: Math.round(width * w), height: Math.round(height * h) }).png().toBuffer(); return (await sharp(part).stats()).channels.map((c) => Math.round(c.mean)); };
  const brown = await seatColour(); await canvas.screenshot({ path: `${out}/seat-touring-120-1440.png` }); await press("Black Magic"); await settled(); const plainSeat = await seatColour(); await canvas.screenshot({ path: `${out}/seat-touring-1440.png` });
  check("touring seat turns brown on the 120th and back again", brown[0] > brown[2] * 1.15 && plainSeat[0] < plainSeat[2] * 1.12, `${brown} then ${plainSeat}`);
  const grip = [0.13, 0.61, 0.03, 0.02]; await press("Dials"); await settled(); const blackGrip = await seatColour(grip); await press("120th Anniversary"); await settled(); const brownGrip = await seatColour(grip);
  check("grips are brown on the 120th only", brownGrip[0] > brownGrip[2] * 1.25 && blackGrip[0] < blackGrip[2] * 1.12, `${brownGrip} against ${blackGrip}`);
  check("options: no console errors or warnings", errors.length === 0, errors.slice(0, 3).join(" | "));
  await page.close();
}
// Mirrors, windshield and protection: each goes on, comes off again and leaves the others alone.
async function boltOns() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 2000 } }); // tall, so nothing scrolls: a half-pixel shift would count as a change
  const errors = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${base}/configurator`);
  await page.locator('[data-bike-canvas][data-status="ready"]').waitFor({ timeout: 45000 });
  const canvas = plain(page.locator("[data-bike-canvas]"));
  const picked = () => page.locator('aside [aria-label][aria-pressed="true"]').evaluateAll((l) => l.map((e) => e.getAttribute("aria-label")).slice(4).join());
  const pixels = async () => sharp(await canvas.screenshot()).removeAlpha().raw().toBuffer();
  const share = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 3) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 90) n++; return (n / (a.length / 3)) * 100; };
  await pressIn(page, "Stock mirrors"); await page.waitForTimeout(2500);
  for (const [fit, undo, says] of [["Bar-end mirrors", "Stock mirrors", "Bar-end mirrors,No windshield"], ["Flyscreen", "No windshield", "Stock mirrors,Flyscreen"], ...["Crash guard", "Crash guard, black", "Crash guard, chrome"].map((c) => [c, c, `Stock mirrors,No windshield,${c}`]), ...["Sump guard", "Sump guard, black"].map((c) => [c, c, `Stock mirrors,No windshield,${c}`])]) {
    const before = await pixels();
    await pressIn(page, fit); await page.waitForTimeout(1200); const fitted = await pixels(), now = await picked();
    await pressIn(page, undo); await page.waitForTimeout(1200); const after = await pixels();
    check(`${fit} goes on and comes off`, share(before, fitted) > 0.15 && share(before, after) < 0.05 && now === says, `changed ${share(before, fitted).toFixed(2)}% then back to ${share(before, after).toFixed(3)}%, ${now}`);
  }
  const looks = new Set();
  for (const c of ["Crash guard", "Crash guard, black", "Crash guard, chrome"]) { await pressIn(page, c); await page.waitForTimeout(600); looks.add((await pixels()).toString("base64")); }
  check("a new crash guard finish replaces the last one", looks.size === 3 && (await picked()) === "Stock mirrors,No windshield,Crash guard, chrome", `${looks.size} looks, ${await picked()}`);
  for (const n of ["Bar-end mirrors", "Flyscreen", "Sump guard, black", "Sump guard"]) await pressIn(page, n);
  check("both guards fit together", (await picked()) === "Bar-end mirrors,Flyscreen,Crash guard, chrome,Sump guard", await picked());
  await openCard(page, "View"); const badge = await heading(page, "Protection").textContent();
  check("protection badge counts two", badge.includes("2"), badge);
  await pressIn(page, "Three-quarter"); await page.waitForTimeout(1500); await canvas.screenshot({ path: `${out}/all-options-1440.png` });
  check("bolt-ons: no console errors or warnings", errors.length === 0, errors.slice(0, 3).join(" | "));
  await page.close();
}
// Zoom, the bike's lights and the night scene, judged by what the picture shows.
async function lightsAndZoom() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 2000 } });
  const errors = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${base}/configurator`);
  await page.locator('[data-bike-canvas][data-status="ready"]').waitFor({ timeout: 45000 });
  const canvas = plain(page.locator("[data-bike-canvas]"));
  const box = await canvas.boundingBox();
  // Average brightness and colour of a part of the picture, given as fractions of it.
  const look = async ([x, y, w, h] = [0, 0, 1, 1], name) => {
    // Six pages share the graphics card here, so wait until the picture has stopped moving.
    let shot = await canvas.screenshot();
    for (let i = 0; i < 25; i++) { await page.waitForTimeout(400); const next = await canvas.screenshot(name ? { path: `${out}/${name}-1440.png` } : {}); const still = next.equals(shot); shot = next; if (still && i > 1) break; }
    const { width, height } = await sharp(shot).metadata();
    const part = await sharp(shot).extract({ left: Math.round(x * width), top: Math.round(y * height), width: Math.round(w * width), height: Math.round(h * height) }).png().toBuffer();
    const s = await sharp(part).stats(); // stats() ignores an extract in the same chain
    const [r, g, b] = s.channels.map((c) => c.mean);
    return { r, g, b, sum: r + g + b, shot };
  };
  const same = (a, b) => a.shot.equals(b.shot);
  const press = (n) => pressIn(page, n);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const bikeShare = async (a) => { const { data, info } = await sharp(a.shot).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let n = 0; for (let i = 0; i < data.length; i += info.channels) if (data[i] < 200) n++; return (n / (data.length / info.channels)) * 100; };

  await press("Three-quarter"); const start = await look();
  await button("Zoom in").click(); await button("Zoom in").click(); const near = await look(undefined, "zoom-in");
  check("zoom in brings the bike closer", (await bikeShare(near)) > (await bikeShare(start)) * 1.6, `${(await bikeShare(start)).toFixed(0)}% to ${(await bikeShare(near)).toFixed(0)}% of the picture`);
  await button("Reset view").click(); const home = await look();
  const { data: p1 } = await sharp(start.shot).removeAlpha().raw().toBuffer({ resolveWithObject: true }), { data: p2 } = await sharp(home.shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let off = 0; for (let i = 0; i < p1.length; i++) if (Math.abs(p1[i] - p2[i]) > 40) off++;
  check("reset view goes back exactly", off / p1.length < 0.002, `${((off / p1.length) * 100).toFixed(3)}% differs`);
  await page.mouse.dblclick(box.x + box.width * 0.62, box.y + box.height * 0.43);
  check("double click goes to a part", !same(home, await look(undefined, "zoom-double-click")));
  await button("Reset view").click();

  await press("Headlight");
  const lamp = [0.36, 0.42, 0.1, 0.14]; // glass only: the red tank beside it would tint the average
  const unlit = await look(lamp); await press("Lights on"); await press("Indicators off"); await press("Night"); await press("Headlight");
  const low = await look(lamp, "night-led-low"); await press("High beam"); const high = await look(lamp, "night-led-high");
  await press("Lights off"); const dark = await look(lamp, "night-lights-off"); await press("Lights on");
  check("night is dark without the lights", dark.sum < unlit.sum * 0.5, `${unlit.sum.toFixed(0)} to ${dark.sum.toFixed(0)}`);
  check("headlight lights up, high beam brighter than low", low.sum > dark.sum * 1.3 && high.sum > low.sum * 1.1, `off ${dark.sum.toFixed(0)}, low ${low.sum.toFixed(0)}, high ${high.sum.toFixed(0)}`);
  await press("Halogen"); await press("Headlight"); const warm = await look(lamp, "night-halogen-high");
  check("halogen is warmer and dimmer than the LED", warm.sum < high.sum * 0.95 && warm.r / warm.b > (high.r / high.b) * 1.25, `sum ${warm.sum.toFixed(0)} against ${high.sum.toFixed(0)}, red to blue ${(warm.r / warm.b).toFixed(2)} against ${(high.r / high.b).toFixed(2)}`);
  await press("LED"); await press("Dials"); await page.waitForTimeout(1500); await look(undefined, "night-dials");
  await press("Rear"); await look(undefined, "night-rear"); await press("Three-quarter");
  const steady = [await look(), await look()]; await press("Indicators on"); const flashes = new Set(); for (let i = 0; i < 6; i++) { await page.waitForTimeout(170); flashes.add((await canvas.screenshot()).toString("base64")); }
  check("indicators flash only when they are on", same(...steady) && flashes.size > 1, `${flashes.size} different pictures`);
  await press("Low beam"); await press("Day"); await press("Lights off"); const after = await look();
  let left = 0; const { data: p3 } = await sharp(after.shot).removeAlpha().raw().toBuffer({ resolveWithObject: true }); for (let i = 0; i < p1.length; i++) if (Math.abs(p1[i] - p3[i]) > 40) left++;
  check("day with the lights off looks as it did at the start", left / p1.length < 0.002, `${((left / p1.length) * 100).toFixed(3)}% differs`);
  check("beam and indicators wait for the lights", await page.locator("aside").getByRole("button", { name: "High beam" }).isDisabled());
  check("lights and zoom: no console errors or warnings", errors.length === 0, errors.slice(0, 3).join(" | "));
  await page.close();
}
// The bike picker, and the page of every bike that has no 3D model yet.
async function bikes() {
  const errors = [];
  const all = new Set();
  await Promise.all([[360, 780], [768, 1024], [1440, 900]].map(async ([width, height]) => {
    const page = await browser.newPage({ viewport: { width, height } });
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`${base}/configurator/hunter-350`);
    await page.waitForTimeout(1500);
    const change = page.getByRole("button", { name: "Change bike" }), dialog = page.getByRole("dialog");
    await change.click();
    const count = {};
    for (const brand of ["KTM", "Royal Enfield"]) {
      await dialog.getByRole("tab", { name: brand }).click();
      const links = await dialog.getByRole("tabpanel").getByRole("link").evaluateAll((l) => l.map((e) => [e.getAttribute("href"), e.textContent, e.getAttribute("aria-current")]));
      count[brand] = links.length; links.forEach((l) => all.add(l[0]));
      if (brand === "Royal Enfield") check(`${width} picker marks the open bike and the one that is ready`, links.filter((l) => l[2]).map((l) => l[0]).join() === "/configurator/hunter-350" && links.filter((l) => l[1].includes("Ready in 3D")).map((l) => l[0]).join() === "/configurator", links.filter((l) => l[2]).join());
      await page.screenshot({ path: `${out}/bikes-${brand.toLowerCase().replace(" ", "-")}-${width}.png` });
    }
    check(`${width} picker lists 18 Royal Enfields and 15 KTMs`, count["Royal Enfield"] === 18 && count.KTM === 15, JSON.stringify(count));
    await page.keyboard.press("Escape"); check(`${width} picker closes with Escape`, (await dialog.count()) === 0);
    await change.click(); await dialog.getByRole("tab", { name: "KTM" }).click(); await dialog.getByRole("link", { name: /^RC 390/ }).click();
    await page.waitForURL("**/configurator/rc-390"); const heading = await page.getByRole("heading", { level: 1 }).textContent();
    check(`${width} picking a bike opens its page`, heading === "RC 390" && (await dialog.count()) === 0 && (await page.locator("[data-coming-soon]").count()) === 1, heading);
    check(`${width} coming-soon page has no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({ path: `${out}/bike-rc-390-${width}.png` });
    if (width === 1440) {
      check("top bar still marks Configurator", (await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Configurator" }).getAttribute("aria-current")) === "page");
      await page.getByRole("link", { name: "Open the Continental GT 650" }).click();
      const ready = await page.locator('[data-bike-canvas][data-status="ready"]').waitFor({ timeout: 45000 }).then(() => true, () => false);
      check("the GT 650 opens in 3D from another bike's page", ready && new URL(page.url()).pathname === "/configurator");
    }
    await page.close();
  }));
  const codes = []; for (const path of all) codes.push([path, (await fetch(base + path)).status]);
  check("every bike in the picker has a page", codes.length === 33 && codes.every((c) => c[1] === 200), codes.filter((c) => c[1] !== 200).join("; ") || `${codes.length} pages`);
  check("an unknown bike is not found", (await fetch(`${base}/configurator/no-such-bike`)).status === 404);
  check("bikes: no console errors", errors.length === 0, errors.slice(0, 2).join(" | "));
}
// The 390 Duke: colours, views, lights and parts on one page, every KTM accessory on another.
async function openDuke(width = 1440, height = 1700) {
  const page = await browser.newPage({ viewport: { width, height } }), errors = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(`${base}/configurator/390-duke`);
  const ready = await page.locator('[data-bike-canvas][data-status="ready"]').waitFor({ timeout: 45000 }).then(() => true, () => false);
  const canvas = plain(page.locator("[data-bike-canvas]")), aside = page.locator("aside");
  /** A picture once the camera has landed: two in a row that match. */
  const settled = async (file) => { let last = ""; for (let i = 0; i < 14; i++) { await page.waitForTimeout(350); const now = (await canvas.screenshot()).toString("base64"); if (now === last) break; last = now; } if (file) save(`${out}/duke-${file}-${width}.png`, Buffer.from(last, "base64")); return last; };
  const press = async (name) => aside.getByRole("button", { name, exact: true }).click();
  return { page, errors, ready, canvas, aside, settled, press };
}
const DUKE_CARDS = ["Protection", "Exhaust", "Seat and tail", "Luggage", "Screen, mirrors and trim", "Graphics kits"];
async function dukeLooks() {
  const { page, errors, ready, aside, settled, press } = await openDuke();
  check("390 Duke loads in 3D", ready);
  const cards = (await page.locator("aside h2").allTextContents()).map((c) => c.replace(/\d.*$/, ""));
  check("390 Duke has every card", cards.join() === ["Exterior colours", ...DUKE_CARDS, "Lights", "Parts shown", "View"].join(), cards.join("|"));
  check("390 Duke no longer says preview", !(await page.getByText("early preview").count()));
  const colours = await aside.locator("button[aria-pressed]:visible").evaluateAll((l) => l.map((b) => b.getAttribute("aria-label"))), looks = new Set();
  for (const c of colours) { await press(c); await page.waitForTimeout(700); looks.add(await settled(`colour-${c.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`)); }
  check("390 Duke has five different colours", colours.length === 5 && looks.size === 5, `${looks.size}`);
  await press(colours[0]);
  await openCard(page, "View"); await page.waitForTimeout(250);
  const views = await aside.locator("button[aria-pressed]:visible").allTextContents(), seen = new Set();
  for (const v of views.filter((v) => v !== "Turntable")) { await press(v); seen.add(await settled(`view-${v.toLowerCase().replace(" ", "-")}`)); }
  check("390 Duke views all differ", seen.size === 11, `${seen.size}`);
  await press("Three-quarter"); const day = await settled();
  await openCard(page, "Lights"); await press("Lights on"); await press("Indicators off"); const lit = await settled("lit"); await press("Night"); await page.waitForTimeout(900); const low = await settled("night-low"); await press("High beam"); await page.waitForTimeout(500); const high = await settled("night-high");
  check("390 Duke lights, night and high beam each change the picture", new Set([day, lit, low, high]).size === 4);
  await press("Braking"); await page.waitForTimeout(1500); const braking = await settled("night-braking"); await press("Riding"); await page.waitForTimeout(600); const riding = await settled("night-riding");
  check("390 Duke brake light: the side cells light up from the same view", braking !== riding);
  await press("Day"); await press("Lights off"); await openCard(page, "View"); await press("Three-quarter"); await openCard(page, "Parts shown"); await press("Pull apart"); await page.waitForTimeout(1500); await settled("apart"); await press("Pull apart"); await page.waitForTimeout(1500);
  const whole = await settled(); await aside.getByRole("checkbox").nth(1).uncheck(); check("390 Duke exhaust can be hidden", (await settled()) !== whole);
  check("390 Duke looks: no console errors or warnings", errors.length === 0, errors.slice(0, 2).join(" | "));
  await page.close();
}
async function dukeParts() {
  const { page, errors, aside, settled, press } = await openDuke();
  let fitted = 0; const same = [];
  for (const card of DUKE_CARDS) {
    await openCard(page, card); await page.waitForTimeout(250);
    for (const name of await aside.locator("button[aria-pressed]:visible").evaluateAll((l) => l.map((b) => b.getAttribute("aria-label")))) {
      await press(name); const on = await settled(`part-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`); await press(name); const off = await settled(); fitted++;
      if (on === off) same.push(name);
    }
  }
  check("390 Duke: every accessory shows on the bike and comes off", fitted === 25 && !same.length, `${fitted} ${same.join()}`);
  const pictures = await page.evaluate(async () => (await Promise.all([...document.querySelectorAll("aside img")].map(async (i) => (await i.decode().then(() => i.naturalWidth, () => 0))))).filter((w) => !w).length);
  check("390 Duke menu pictures load", pictures === 0, `${pictures} missing`);
  // Parts that need the same place on the bike push each other out.
  const pressed = async () => (await aside.locator('button[aria-pressed="true"]:visible').evaluateAll((l) => l.map((b) => b.getAttribute("aria-label")))).join();
  await openCard(page, "Protection"); await press("Crash bars, orange"); await press("Crash bars, black"); check("390 Duke: one set of crash bars at a time", (await pressed()) === "Crash bars, black", await pressed());
  await openCard(page, "Seat and tail"); await press("Pillion seat cover"); await press("Grab handles"); await openCard(page, "Luggage"); await press("Pillion seat bag"); await openCard(page, "Seat and tail"); check("390 Duke: the seat bag takes the pillion's place", (await pressed()) === "", await pressed());
  await openCard(page, "Luggage"); await press("Top case and carrier"); await press("Tank bag"); await openCard(page, "Exhaust"); await press("Akrapovi\u010d Slip-On"); await openCard(page, "Screen, mirrors and trim"); await press("Fly screen, carbon"); await press("Bar-end mirrors"); await openCard(page, "View"); await press("Three-quarter"); await settled("loaded");
  check("390 Duke parts: no console errors or warnings", errors.length === 0, errors.slice(0, 2).join(" | "));
  await page.close();
  const phone = await openDuke(360, 780); await openCard(phone.page, "Screen, mirrors and trim"); await phone.page.waitForTimeout(500); await phone.page.screenshot({ path: `${out}/duke-page-360.png`, fullPage: true });
  check("360 Duke page has no sideways scroll", await phone.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await phone.page.close();
}
// The way in: top bar, phone menu and the old address.
async function entrances() {
  const errors = [];
  const open = async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(base, { waitUntil: "load" });
    await page.waitForTimeout(1500); // let React finish before any screenshot touches the page
    return page;
  };
  const lands = (page) => page.waitForURL(/\/configurator$/, { timeout: 20000 }).then(() => true, () => false);
  for (const width of [360, 768, 1024, 1280, 1440]) {
    const page = await open(width);
    const fits = await page.evaluate(() => [...document.querySelectorAll("nav[aria-label=Main] a, nav[aria-label=Main] button")].filter((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map((e) => { const r = e.getBoundingClientRect(); return !r.width || (r.right <= innerWidth - 16 && r.height <= 50) ? "" : `${e.textContent.trim().slice(0, 20)} right ${Math.round(r.right)} height ${Math.round(r.height)}`; }).filter(Boolean).join("; "));
    check(`${width} top bar fits`, fits === "", fits);
    if (width === 1024 || width === 1440) await page.screenshot({ path: `${out}/menu-${width}.png`, clip: { x: 0, y: 0, width, height: 170 } });
    if (width === 360) { await page.getByRole("button", { name: "Open menu" }).click(); await page.getByRole("dialog").getByRole("link", { name: "Bike configurator" }).click(); check("phone menu opens the configurator", await lands(page)); }
    if (width === 1440) { await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Configurator" }).click(); check("top bar opens the configurator", await lands(page)); }
    if (width === 1024) { await page.goto(`${base}/demo/configurator`); check("old address still works", new URL(page.url()).pathname === "/configurator"); }
    await page.close();
  }
  check("entrances: no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
}
if (process.env.ONLY === "duke") await Promise.all([dukeLooks(), dukeParts()]);
else await Promise.all([entrances(), run(360, 780), run(768, 1024), run(1440, 900), options(), boltOns(), lightsAndZoom(), bikes(), dukeLooks(), dukeParts()]);
await browser.close();
console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
