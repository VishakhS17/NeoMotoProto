// S2 listing logic: filter state <-> URL, filtering, sorting and facet counts. Client-safe and pure.
import type { ListingItem } from "@/lib/cards";

export type SortKey = "featured" | "popular" | "new" | "price-asc" | "price-desc" | "discount" | "rating";

export const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Featured" },
  { key: "popular", label: "Best selling" },
  { key: "new", label: "Newest first" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "discount", label: "Biggest discount" },
  { key: "rating", label: "Top rated" },
];

export const PRICE_BUCKETS: { id: string; label: string; min: number | null; max: number | null }[] = [
  { id: "u2", label: "Under 2,000", min: null, max: 1999 },
  { id: "2-5", label: "2,000 – 5,000", min: 2000, max: 5000 },
  { id: "5-15", label: "5,000 – 15,000", min: 5000, max: 15000 },
  { id: "15p", label: "Over 15,000", min: 15000, max: null },
];

export const DISCOUNTS = [10, 25, 40];

export type Filters = {
  q: string;
  cat: string[];
  brand: string[];
  set: string[];
  min: number | null; // INR
  max: number | null; // INR
  off: number; // minimum % off, 0 = any
  stock: boolean;
  sort: SortKey;
};

export const EMPTY: Filters = { q: "", cat: [], brand: [], set: [], min: null, max: null, off: 0, stock: false, sort: "featured" };

type SP = Record<string, string | string[] | undefined>;
const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? v.split(",") : []).map((s) => s.trim()).filter(Boolean);
const num = (v: string | string[] | undefined) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
};

export function parseFilters(sp: SP): Filters {
  const sort = (Array.isArray(sp.sort) ? sp.sort[0] : sp.sort) as SortKey;
  const q = Array.isArray(sp.q) ? sp.q[0] : sp.q;
  return {
    q: (q ?? "").trim().slice(0, 80),
    cat: list(sp.cat),
    brand: list(sp.brand),
    set: list(sp.set),
    min: num(sp.min),
    max: num(sp.max),
    off: Math.min(90, num(sp.off) ?? 0),
    stock: sp.stock === "1",
    sort: SORTS.some((s) => s.key === sort) ? sort : "featured",
  };
}

/** Serialises filters for the address bar. Locked facets (on brand or collection pages) are left out. */
export function toQuery(f: Filters, locked: { cat?: string; brand?: string } = {}): string {
  const u = new URLSearchParams();
  if (f.q) u.set("q", f.q);
  const cat = f.cat.filter((c) => c !== locked.cat);
  const brand = f.brand.filter((b) => b !== locked.brand);
  if (cat.length) u.set("cat", cat.join(","));
  if (brand.length) u.set("brand", brand.join(","));
  if (f.set.length) u.set("set", f.set.join(","));
  if (f.min != null) u.set("min", String(f.min));
  if (f.max != null) u.set("max", String(f.max));
  if (f.off) u.set("off", String(f.off));
  if (f.stock) u.set("stock", "1");
  if (f.sort !== "featured") u.set("sort", f.sort);
  const s = u.toString();
  return s ? `?${s}` : "";
}

const now = (i: ListingItem) => (i.salePrice && i.salePrice < i.price ? i.salePrice : i.price);

/** Light synonym handling so riders find parts with the words they use. */
const SYNONYMS: Record<string, string[]> = {
  disc: ["disk", "rotor"],
  disk: ["disc", "rotor"],
  brake: ["rotor", "lever"],
  light: ["headlight", "lamp"],
  lamp: ["headlight", "lamp"],
  silencer: ["exhaust", "muffler"],
  muffler: ["exhaust", "muffler"],
  shock: ["suspension"],
  shocks: ["suspension"],
  bluetooth: ["intercom"],
  re: ["royal enfield"],
  mobile: ["phone"],
};

export function matchesQuery(i: ListingItem, q: string): boolean {
  const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
  return tokens.every((t) => i.terms.includes(t) || (SYNONYMS[t] ?? []).some((s) => i.terms.includes(s)));
}

type Facet = "cat" | "brand" | "set" | "price" | "off" | "stock";

function passes(i: ListingItem, f: Filters, skip?: Facet): boolean {
  if (f.q && !matchesQuery(i, f.q)) return false;
  if (skip !== "cat" && f.cat.length && !f.cat.includes(i.collection)) return false;
  if (skip !== "brand" && f.brand.length && !f.brand.includes(i.brand)) return false;
  if (skip !== "set" && f.set.length && !f.set.some((s) => i.sets.includes(s))) return false;
  if (skip !== "price") {
    if (f.min != null && now(i) < f.min) return false;
    if (f.max != null && now(i) > f.max) return false;
  }
  if (skip !== "off" && f.off && i.discount < f.off) return false;
  if (skip !== "stock" && f.stock && i.stock <= 0) return false;
  return true;
}

export function applyFilters(items: ListingItem[], f: Filters): ListingItem[] {
  const out = items.filter((i) => passes(i, f));
  const by: Record<SortKey, (a: ListingItem, b: ListingItem) => number> = {
    // Featured: real products before placeholders, in-stock first, then popularity.
    featured: (a, b) => Number(a.isPlaceholder) - Number(b.isPlaceholder) || Number(b.stock > 0) - Number(a.stock > 0) || b.popularity - a.popularity,
    popular: (a, b) => b.popularity - a.popularity,
    new: (a, b) => b.createdAt.localeCompare(a.createdAt),
    "price-asc": (a, b) => now(a) - now(b),
    "price-desc": (a, b) => now(b) - now(a),
    discount: (a, b) => b.discount - a.discount || now(a) - now(b),
    rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.reviews.length - a.reviews.length,
  };
  return out.sort(by[f.sort]);
}

/** How many items each option would show, given every other active filter. */
export function facetCounts(items: ListingItem[], f: Filters) {
  const count = (facet: Facet, test: (i: ListingItem) => boolean) => items.filter((i) => passes(i, f, facet) && test(i)).length;
  return {
    cat: (slug: string) => count("cat", (i) => i.collection === slug),
    brand: (slug: string) => count("brand", (i) => i.brand === slug),
    set: (slug: string) => count("set", (i) => i.sets.includes(slug)),
    price: (min: number | null, max: number | null) => count("price", (i) => (min == null || now(i) >= min) && (max == null || now(i) <= max)),
    off: (pct: number) => count("off", (i) => i.discount >= pct),
    stock: () => count("stock", (i) => i.stock > 0),
  };
}

export function activeCount(f: Filters, locked: { cat?: string; brand?: string } = {}): number {
  return (
    f.cat.filter((c) => c !== locked.cat).length +
    f.brand.filter((b) => b !== locked.brand).length +
    f.set.length +
    (f.min != null || f.max != null ? 1 : 0) +
    (f.off ? 1 : 0) +
    (f.stock ? 1 : 0)
  );
}
