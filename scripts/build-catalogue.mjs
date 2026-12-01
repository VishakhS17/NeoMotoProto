// Builds data/products.json from the scraped Neomoto catalogue (reference/neomoto/raw-products.json,
// captured by scripts/scrape-neomoto.mjs) plus prototype-only merchandising data: collections,
// variants, stock, weights, wholesale tiers and mock reviews. Re-run: node scripts/build-catalogue.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const raw = JSON.parse(fs.readFileSync(path.join(ROOT, "reference/neomoto/raw-products.json"), "utf8"));
const bySlug = Object.fromEntries(raw.map((r) => [r.slug, r]));

// Curated metadata per real product (slug on neomoto.in -> our data)
const curated = [
  { src: "neo-performance-suspension-bear-650", slug: "neo-performance-suspension-bear-650", name: "Neo Performance Suspension · Bear 650", collection: "suspension", brand: "neomoto", hsn: "8714", weight: 4200, tags: ["Royal Enfield", "Bear 650"], wholesale: true, highlights: ["Fully adjustable preload and rebound", "Tuned for Indian roads", "Bolt-on fit, no modification"] },
  { src: "super-meteor-650-shotgun-650", slug: "neo-performance-suspension-super-meteor-shotgun-650", name: "Neo Performance Suspension · Super Meteor 650 / Shotgun 650", collection: "suspension", brand: "neomoto", hsn: "8714", weight: 4400, tags: ["Royal Enfield", "Super Meteor 650", "Shotgun 650"], highlights: ["Fully adjustable kit", "Sharper cornering, calmer highway ride", "Made for the 650 cruiser chassis"] },
  { src: "neo-performance-suspension", slug: "neo-performance-suspension-gt650-interceptor-650", name: "Neo Performance Suspension · GT 650 & Interceptor 650", collection: "suspension", brand: "neomoto", hsn: "8714", weight: 4200, tags: ["Royal Enfield", "Interceptor 650", "Continental GT 650"], wholesale: true, highlights: ["Fully adjustable", "Precision damping", "Pair supplied"] },
  { src: "neo-mx-exhaust", slug: "neo-mx-exhaust", name: "Neo MX Exhaust", collection: "exhaust", brand: "neomoto", hsn: "8714", weight: 1600, tags: ["Made in India"], highlights: ["Full aluminium build", "Dual dB killer included", "Touring to track tone"], variants: { name: "Finish", values: [["Brushed Silver", 0], ["Matte Black", 800]] } },
  { src: "neo-mx-exhaust-for-ktm", slug: "neo-mx-exhaust-ktm", name: "Neo MX Exhaust for KTM", collection: "exhaust", brand: "neomoto", hsn: "8714", weight: 1600, tags: ["KTM", "Duke", "RC"], wholesale: true, highlights: ["Full aluminium build", "Dual dB killer included", "Slip-on for KTM"], variants: { name: "Model", values: [["Duke 390 (Gen 3)", 0], ["Duke 250 (Gen 3)", 0], ["RC 390", 500]] } },
  { src: "neo-trail-rage-exhaust", slug: "neo-trail-rage-exhaust", name: "Neo Trail Rage Exhaust", collection: "exhaust", brand: "neomoto", hsn: "8714", weight: 1800, tags: ["Adventure"], highlights: ["Vertical baffle system", "Signature deep tone", "Stainless construction"] },
  { src: "hogo-racing-muffler", slug: "hogo-racing-muffler", name: "Hogo Racing Muffler", collection: "exhaust", brand: "hogo", hsn: "8714", weight: 1500, tags: ["Universal"], highlights: ["Racing-grade muffler", "Performance sound upgrade", "Universal 51 mm inlet"] },
  { src: "1390headlightforduke", slug: "neomoto-1390-headlight-duke", name: "Neomoto 1390 Headlight for Duke", collection: "headlight", brand: "neomoto", hsn: "8512", weight: 1300, tags: ["KTM", "Duke"], wholesale: true, highlights: ["1390-style projector face", "Ultra-bright LED", "Plug-and-play for all Dukes"] },
  { src: "neomoto-custom-led-headlight-for-royal-enfield-bikes", slug: "neomoto-custom-led-headlight-royal-enfield", name: "Neomoto Custom LED Headlight for Royal Enfield", collection: "headlight", brand: "neomoto", hsn: "8512", weight: 1100, tags: ["Royal Enfield"], highlights: ["Fits all RE round-lamp models", "Projector low and high beam", "Retains stock wiring"], variants: { name: "Ring", values: [["Chrome", 0], ["Black", 0]] } },
  { src: "neomoto-custom-universal-visor-front-headlight-windshield", slug: "neomoto-universal-headlight-visor", name: "Neomoto Universal Headlight Visor", collection: "headlight", brand: "neomoto", hsn: "8714", weight: 600, tags: ["Universal"], highlights: ["Aerodynamic deflection", "Aggressive street styling", "Universal mounting kit"] },
  { src: "ktm-fork-cover", slug: "ktm-fork-cover", name: "KTM Fork Cover", collection: "fork-cartridge", brand: "ktm", hsn: "8714", weight: 400, tags: ["KTM"], wholesale: true, highlights: ["Shields fork seals", "OEM-style fit", "UV-stable finish"], variants: { name: "Colour", values: [["Orange", 0], ["White", 0]] } },
  { src: "foldableescapemirror", slug: "neomoto-adventure-foldable-escape-mirror", name: "Neomoto Adventure Foldable Escape Mirror", collection: "other-accessories", brand: "neomoto", hsn: "8714", weight: 700, tags: ["Adventure"], wholesale: true, ribbon: "Best Seller", highlights: ["Folds on impact", "Vibration-damped", "Adventure-ready"] },
  { src: "radarmirrors", slug: "neomoto-radar-mirrors", name: "Neomoto Radar Mirrors", collection: "other-accessories", brand: "neomoto", hsn: "8714", weight: 650, tags: ["Universal"], highlights: ["Wide-angle glass", "Aerodynamic housings", "Lightweight"] },
  { src: "premium-cnc-adjustable-foldable-clutch-brake-lever-set", slug: "cnc-adjustable-foldable-lever-set", name: "CNC Adjustable & Foldable Clutch & Brake Lever Set", collection: "other-accessories", brand: "neomoto", hsn: "8714", weight: 500, tags: ["KTM", "Royal Enfield"], wholesale: true, highlights: ["6-step reach adjust", "Folds instead of snapping", "CNC-machined aluminium"], variants: { name: "Colour", values: [["Orange", 0], ["Black", 0], ["Gold", 200]] } },
  { src: "neo-xplore-handlebar", slug: "neo-xplore-handlebar", name: "Neo Xplore Handlebar", collection: "other-accessories", brand: "neomoto", hsn: "8714", weight: 1200, tags: ["Adventure"], highlights: ["Calculated sweep and rise", "Tapered 28 mm bar", "Crossbar pad included"] },
  { src: "ryan-handguard", slug: "ryan-handguard", name: "Ryan Handguard", collection: "other-accessories", brand: "neomoto", hsn: "8714", weight: 900, tags: ["Adventure"], highlights: ["Aluminium backbone", "Protects levers and hands", "Replaceable shells"], variants: { name: "Shell colour", values: [["Orange", 0], ["Black", 0], ["White", 0]] } },
  { src: "ktm-tank-cap", slug: "ktm-cnc-tank-cap", name: "KTM CNC Tank Cap", collection: "other-accessories", brand: "ktm", hsn: "8714", weight: 300, tags: ["KTM", "Duke", "RC"], highlights: ["CNC-machined", "Anodised finish", "Lockable"], variants: { name: "Colour", values: [["Orange", 0], ["Black", 0]] } },
  { src: "ktm-clear-clutch-kit", slug: "ktm-clear-clutch-cover-kit", name: "KTM Clear Clutch Cover Kit", collection: "other-accessories", brand: "ktm", hsn: "8714", weight: 1100, tags: ["KTM"], lowStock: true, highlights: ["See-through clutch cover", "Billet ring and bolts", "Show-bike finish"] },
  { src: "ktm-mudgaurd-extenteder-by-neo-moto", slug: "ktm-mudguard-extender", name: "KTM Mudguard Extender", collection: "other-accessories", brand: "ktm", hsn: "8714", weight: 250, tags: ["KTM"], wholesale: true, highlights: ["OEM-style fit", "Extended coverage", "Tool-free install"] },
  { src: "mobile-phone-holder", slug: "mobile-phone-holder-rock-solid", name: "Mobile Phone Holder · Rock-Solid Grip", collection: "other-accessories", brand: "neomoto", hsn: "8714", weight: 350, tags: ["Universal"], highlights: ["Vibration dampener", "One-hand lock", "360° rotation"], variants: { name: "Charging", values: [["Without charger", 0], ["With USB-C charger", 500]] } },
  { src: "mobile-phone-holder-1", slug: "mobile-phone-holder-navigator", name: "Mobile Phone Holder · Navigator", collection: "other-accessories", brand: "neomoto", hsn: "8714", weight: 300, tags: ["Universal"], flash: true, highlights: ["Quick-release cradle", "Fits 4.7–7 inch phones", "Bar and mirror mount"] },
  { src: "asmaxf1prointercom", slug: "asmax-f1-pro-intercom", name: "Asmax F1 Pro Intercom", collection: "other-accessories", brand: "asmax", hsn: "8517", weight: 250, tags: ["Helmet"], ribbon: "New", highlights: ["Bluetooth 5.3", "IPX7 waterproof", "Long battery life"] },
  { src: "asmaxf1plusintercom", slug: "asmax-f1-plus-intercom", name: "Asmax F1 Plus Intercom", collection: "other-accessories", brand: "asmax", hsn: "8517", weight: 240, tags: ["Helmet"], ribbon: "New", highlights: ["Bluetooth 5.3", "1,200 m range", "DSP noise reduction"] },
  { src: "asmax-s2-intercom", slug: "asmax-s2-intercom", name: "Asmax S2 Intercom", collection: "other-accessories", brand: "asmax", hsn: "8517", weight: 220, tags: ["Helmet"], outOfStock: true, highlights: ["Bluetooth 5.3", "DSP noise reduction", "Waterproof"] },
  { src: "asmaxt10tyreinflator", slug: "asmax-t10-tyre-inflator", name: "Asmax T10 Tyre Inflator", collection: "other-accessories", brand: "asmax", hsn: "8414", weight: 450, tags: ["Universal"], highlights: ["Digital pressure gauge", "Auto shut-off", "LED torch"] },
];

// Clearly named placeholders where the live store has no product in a collection yet
const placeholders = [
  { slug: "placeholder-fork-cartridge-kit-41", name: "Placeholder · Fork Cartridge Kit 41 mm", collection: "fork-cartridge", price: 18999, sale: 16999, weight: 2200, tags: ["Royal Enfield"] },
  { slug: "placeholder-fork-cartridge-kit-43-adjustable", name: "Placeholder · Adjustable Fork Cartridge 43 mm", collection: "fork-cartridge", price: 24999, sale: null, weight: 2400, tags: ["KTM"] },
  { slug: "placeholder-fork-spring-set", name: "Placeholder · Progressive Fork Spring Set", collection: "fork-cartridge", price: 6999, sale: 5999, weight: 1500, tags: ["Universal"] },
  { slug: "placeholder-disc-rotor-320-front", name: "Placeholder · Floating Disc Rotor 320 mm (Front)", collection: "disk-rotors", price: 8999, sale: 7499, weight: 1300, tags: ["KTM"] },
  { slug: "placeholder-disc-rotor-300-wave", name: "Placeholder · Wave Disc Rotor 300 mm", collection: "disk-rotors", price: 6499, sale: null, weight: 1200, tags: ["Royal Enfield"] },
  { slug: "placeholder-disc-rotor-240-rear", name: "Placeholder · Disc Rotor 240 mm (Rear)", collection: "disk-rotors", price: 3999, sale: 3499, weight: 800, tags: ["Universal"] },
  { slug: "placeholder-aux-lamp-40w-pair", name: "Placeholder · 40 W Aux Lamp Pair", collection: "aux-lamps", price: 7999, sale: 6499, weight: 900, tags: ["Adventure"] },
  { slug: "placeholder-aux-lamp-mini-cube", name: "Placeholder · Mini Cube Aux Lamp", collection: "aux-lamps", price: 3499, sale: null, weight: 400, tags: ["Universal"] },
  { slug: "placeholder-aux-lamp-mounting-kit", name: "Placeholder · Aux Lamp Mount & Wiring Kit", collection: "aux-lamps", price: 1499, sale: 999, weight: 350, tags: ["Universal"] },
  { slug: "placeholder-tubeless-spoke-rim-19", name: "Placeholder · Tubeless Spoke Rim 19 in", collection: "rims", price: 22999, sale: null, weight: 5200, tags: ["Royal Enfield", "Himalayan"] },
  { slug: "placeholder-alloy-rim-set-17", name: "Placeholder · Alloy Rim Set 17 in", collection: "rims", price: 34999, sale: 31999, weight: 9800, tags: ["Royal Enfield", "Interceptor 650"] },
];

const reviewers = ["Arjun K.", "Meera S.", "Rohit P.", "Fatima N.", "Karthik R.", "Sneha D.", "Vikram T.", "Ananya B.", "Imran H.", "Deepa M."];
const reviewBodies = [
  ["Night and day difference", "Fitted it at the Neomoto workshop. Highway stability is far better and the finish looks premium."],
  ["Worth every rupee", "Build quality is solid. Took about an hour to install with the included hardware."],
  ["Great fit", "Exactly as described. Packaging was good and delivery to Pune took three days."],
  ["Good, minor niggle", "Works well. The instructions could be clearer, but support on WhatsApp sorted it quickly."],
  ["Looks factory", "Looks like it came from the factory. Lots of compliments at the weekend ride."],
];

function wholesaleTiers(sale) {
  const r = (x) => Math.round(x / 10) * 10;
  return { moq: 5, tiers: [{ min: 5, price: r(sale * 0.9) }, { min: 10, price: r(sale * 0.84) }, { min: 25, price: r(sale * 0.78) }] };
}

function mkReviews(i, n) {
  return Array.from({ length: n }, (_, k) => {
    const [title, body] = reviewBodies[(i + k) % reviewBodies.length];
    return { id: `r-${i}-${k}`, author: reviewers[(i * 3 + k) % reviewers.length], rating: [5, 5, 4, 5, 4][(i + k) % 5], title, body, date: `2026-${String(((i + k) % 10) + 1).padStart(2, "0")}-${String(((i * 7 + k) % 27) + 1).padStart(2, "0")}`, verified: k % 3 !== 2 };
  });
}

const products = [];
curated.forEach((c, i) => {
  const r = bySlug[c.src];
  if (!r) throw new Error(`missing scraped product ${c.src}`);
  const price = r.price;
  const sale = r.discountedPrice && r.discountedPrice < price ? r.discountedPrice : null;
  const effective = sale ?? price;
  const baseStock = c.outOfStock ? 0 : c.lowStock ? 2 : 8 + ((i * 7) % 30);
  const options = c.variants ? [{ name: c.variants.name, values: c.variants.values.map((v) => v[0]) }] : [];
  const variants = c.variants
    ? c.variants.values.map(([v, delta], k) => ({
        id: `${c.slug}--${v.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        options: { [c.variants.name]: v },
        price: price + delta,
        salePrice: sale ? sale + delta : null,
        stock: c.outOfStock ? 0 : k === c.variants.values.length - 1 && i % 2 ? 3 : baseStock,
      }))
    : [];
  const nReviews = [3, 2, 4, 1, 0, 2, 3][i % 7];
  products.push({
    id: `p${String(i + 1).padStart(3, "0")}`,
    slug: c.slug,
    name: c.name,
    brand: c.brand,
    collection: c.collection,
    price,
    salePrice: sale,
    currency: "INR",
    description: (r.description || "").replace(/\s+/g, " ").replace(/^pgrade/, "Upgrade").trim(),
    highlights: c.highlights || [],
    tags: c.tags || [],
    images: r.images.map((src, n) => {
      // rename scraped files (named after the old Wix slug) to our slug
      const want = `/products/${c.slug}-${n + 1}.jpg`;
      const from = path.join(ROOT, "public", src);
      const to = path.join(ROOT, "public", want);
      if (src !== want && fs.existsSync(from) && !fs.existsSync(to)) fs.renameSync(from, to);
      return want;
    }),
    ribbon: c.ribbon || (r.ribbon ? (/new arrival/i.test(r.ribbon) ? "New Arrival" : /best/i.test(r.ribbon) ? "Best Seller" : "New") : null),
    stock: variants.length ? variants.reduce((a, v) => a + v.stock, 0) : baseStock,
    maxPerOrder: c.flash ? 2 : 5,
    weightGrams: c.weight,
    hsn: c.hsn,
    gstRate: 18,
    options,
    variants,
    wholesale: c.wholesale ? wholesaleTiers(effective) : null,
    rating: nReviews ? Number((mkReviews(i, nReviews).reduce((a, x) => a + x.rating, 0) / nReviews).toFixed(1)) : null,
    reviews: mkReviews(i, nReviews),
    isPlaceholder: false,
    source: r.url,
    createdAt: `2026-${String((i % 11) + 1).padStart(2, "0")}-10`,
  });
});

placeholders.forEach((p, k) => {
  const i = curated.length + k;
  products.push({
    id: `p${String(i + 1).padStart(3, "0")}`,
    slug: p.slug,
    name: p.name,
    brand: "neomoto",
    collection: p.collection,
    price: p.price,
    salePrice: p.sale,
    currency: "INR",
    description: "Placeholder product for the design prototype. Neomoto to supply the real product name, photos, specifications and price for this collection.",
    highlights: ["Placeholder spec line one", "Placeholder spec line two"],
    tags: p.tags,
    images: [`/products/placeholder-${p.collection}.svg`],
    ribbon: null,
    stock: 6 + k,
    maxPerOrder: 5,
    weightGrams: p.weight,
    hsn: p.collection === "aux-lamps" ? "8512" : "8714",
    gstRate: 18,
    options: [],
    variants: [],
    wholesale: p.wholesale ? wholesaleTiers(p.sale ?? p.price) : null,
    rating: null,
    reviews: [],
    isPlaceholder: true,
    source: null,
    createdAt: "2026-11-20",
  });
});

fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "data/products.json"), JSON.stringify(products, null, 2) + "\n");

// Placeholder SVG tiles per collection (neutral, clearly labelled)
const labels = { "fork-cartridge": "Fork Cartridge", "disk-rotors": "Disc Rotor", "aux-lamps": "Aux Lamp", rims: "Rim" };
for (const [key, label] of Object.entries(labels)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200"><rect width="1200" height="1200" fill="#F3F1EC"/><g fill="none" stroke="#D6D1C7" stroke-width="6"><circle cx="600" cy="540" r="230"/><circle cx="600" cy="540" r="90"/><path d="M370 540h460M600 310v460"/></g><text x="600" y="900" text-anchor="middle" font-family="Arial, sans-serif" font-size="56" font-weight="700" fill="#6B655B">${label}</text><text x="600" y="975" text-anchor="middle" font-family="Arial, sans-serif" font-size="36" fill="#8A8478">Placeholder image · Neomoto to supply</text></svg>`;
  fs.writeFileSync(path.join(ROOT, `public/products/placeholder-${key}.svg`), svg);
}

const by = products.reduce((m, p) => ((m[p.collection] = (m[p.collection] || 0) + 1), m), {});
console.log(products.length, "products", by);
