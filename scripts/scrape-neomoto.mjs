// One-off, polite catalogue capture from neomoto.in (Wix store).
// ~1 request per 1.1 s; hard cap on requests. Output: reference/neomoto/raw-products.json
// and up to 2 images per product in public/products/.
import fs from "node:fs";
import path from "node:path";

import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REF = path.join(ROOT, "reference", "neomoto");
const IMG = path.join(ROOT, "public", "products");
const CAP = Number(process.env.REQ_CAP || 90);
const UA = { "User-Agent": "Mozilla/5.0 (Neomoto design prototype research; polite)" };
let count = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, binary = false) {
  if (count >= CAP) throw new Error("request cap reached");
  count++;
  await sleep(1100);
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return binary ? Buffer.from(await res.arrayBuffer()) : res.text();
}

const decode = (s) =>
  s
    .replace(/\\u002F/g, "/")
    .replace(/\\\//g, "/")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, "\n")
    .replace(/&amp;/g, "&");

fs.mkdirSync(IMG, { recursive: true });
const sitemap = fs.readFileSync(path.join(REF, "store-products-sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(https:\/\/www\.neomoto\.in\/product-page\/[^<]+)<\/loc>/g)].map((m) => m[1]);
const out = [];

for (const url of urls) {
  const slug = url.split("/").pop();
  try {
    const html = slug === "neo-performance-suspension-bear-650" && fs.existsSync(path.join(REF, "sample-product.html"))
      ? fs.readFileSync(path.join(REF, "sample-product.html"), "utf8")
      : await get(url);
    const ldRaw = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map((m) => { try { return JSON.parse(m[1]); } catch { return null; } })
      .find((j) => j && j["@type"] === "Product");
    const pm = html.match(/"ribbon":("[^"]*"|null),"brand":("[^"]*"|null),"price":([\d.]+),"comparePrice":([\d.]+),"discountedPrice":([\d.]+)/);
    const media = [...html.matchAll(/"mediaType":"PHOTO"/g)].length;
    const mediaIds = [...new Set([...html.matchAll(/"id":"([0-9a-f]{6}_[0-9a-f]{32}~mv2\.(?:jpg|jpeg|png|webp))","url"/g)].map((m) => m[1]))];
    const optionTitles = [...html.matchAll(/"optionType":"(?:drop_down|color)","title":"([^"]+)","selections":\[(.*?)\]/g)].map((m) => ({
      title: decode(m[1]),
      values: [...m[2].matchAll(/"description":"([^"]+)"/g)].map((x) => decode(x[1])),
    }));
    const infoSections = [...html.matchAll(/"title":"([^"]{2,60})","description":"((?:[^"\\]|\\.)*)","index"/g)].map((m) => ({ title: decode(m[1]), html: decode(m[2]) }));
    const images = [];
    for (const [i, id] of mediaIds.slice(0, 2).entries()) {
      const file = `${slug}-${i + 1}.jpg`;
      const dest = path.join(IMG, file);
      if (!fs.existsSync(dest)) {
        const buf = await get(`https://static.wixstatic.com/media/${id}/v1/fit/w_1200,h_1200,q_85/file.jpg`, true);
        fs.writeFileSync(dest, buf);
      }
      images.push(`/products/${file}`);
    }
    out.push({
      slug,
      url,
      name: ldRaw?.name,
      description: ldRaw?.description,
      availability: ldRaw?.offers?.availability,
      ldPrice: ldRaw?.offers?.price,
      ribbon: pm ? JSON.parse(pm[1]) : null,
      brand: pm ? JSON.parse(pm[2]) : null,
      price: pm ? Number(pm[3]) : Number(ldRaw?.offers?.price),
      discountedPrice: pm ? Number(pm[5]) : null,
      mediaCount: media,
      options: optionTitles,
      infoSections: infoSections.slice(0, 4),
      images,
    });
    console.log(`ok ${slug} (${count} req)`);
  } catch (e) {
    console.log(`fail ${slug}: ${e.message}`);
  }
}
fs.writeFileSync(path.join(REF, "raw-products.json"), JSON.stringify(out, null, 2));
console.log(`done: ${out.length} products, ${count} requests`);
