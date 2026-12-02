import "server-only";
/**
 * lib/data.ts: the ONLY place the app reads catalogue and configuration data.
 *
 * Today every function reads the JSON files in /data. To move to a database (e.g. Neon Postgres),
 * re-implement these functions with queries and keep their names and return types (see lib/types.ts
 * and DEPLOY.md). Pages and components never import /data directly; they call these functions on the
 * server and pass plain objects to client components as props.
 */
import productsJson from "@/data/products.json";
import collectionsJson from "@/data/collections.json";
import brandsJson from "@/data/brands.json";
import couponsJson from "@/data/coupons.json";
import flashSalesJson from "@/data/flash-sales.json";
import currenciesJson from "@/data/currencies.json";
import zonesJson from "@/data/zones.json";
import countriesJson from "@/data/countries.json";
import carriersJson from "@/data/carriers.json";
import usersJson from "@/data/users.json";
import settingsJson from "@/data/settings.json";
import pagesJson from "@/data/pages.json";
import adminJson from "@/data/admin.json";
import type {
  Brand,
  Carrier,
  Collection,
  Country,
  Coupon,
  Currency,
  DemoUser,
  FlashSale,
  Product,
  Zone,
} from "@/lib/types";

export type Settings = typeof settingsJson;

const products = productsJson as Product[];
const collections = (collectionsJson as Collection[]).slice().sort((a, b) => a.order - b.order);
const brands = brandsJson as Brand[];

// ---------- Catalogue ----------
export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductsByCollection(slug: string): Promise<Product[]> {
  return products.filter((p) => p.collection === slug);
}

export async function getProductsByBrand(slug: string): Promise<Product[]> {
  return products.filter((p) => p.brand === slug);
}

export async function getRelatedProducts(product: Product, limit = 8): Promise<Product[]> {
  const same = products.filter((p) => p.id !== product.id && p.collection === product.collection);
  const rest = products.filter((p) => p.id !== product.id && p.collection !== product.collection && p.brand === product.brand);
  return [...same, ...rest].slice(0, limit);
}

export async function getNewLaunches(limit = 10): Promise<Product[]> {
  return products
    .filter((p) => !p.isPlaceholder && (p.ribbon === "New Arrival" || p.ribbon === "New"))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function getBestSellers(limit = 10): Promise<Product[]> {
  return products
    .filter((p) => !p.isPlaceholder)
    .sort((a, b) => (b.reviews.length - a.reviews.length) || ((b.rating ?? 0) - (a.rating ?? 0)))
    .slice(0, limit);
}

export async function searchProducts(query: string, limit = 8): Promise<Product[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products
    .filter((p) => [p.name, p.brand, p.collection, ...p.tags].join(" ").toLowerCase().includes(q))
    .slice(0, limit);
}

export async function getCollections(): Promise<Collection[]> {
  return collections;
}

export async function getCollection(slug: string): Promise<Collection | null> {
  return collections.find((c) => c.slug === slug) ?? null;
}

export async function getBrands(): Promise<Brand[]> {
  return brands;
}

export async function getBrand(slug: string): Promise<Brand | null> {
  return brands.find((b) => b.slug === slug) ?? null;
}

// ---------- Commerce configuration ----------
export async function getCoupons(): Promise<Coupon[]> {
  return couponsJson as Coupon[];
}

export async function getFlashSales(): Promise<FlashSale[]> {
  return flashSalesJson as FlashSale[];
}

/** The live flash sale for a product, if any (C1 flash-sale cap). */
export async function getActiveFlashSale(productSlug: string, at: Date = new Date()): Promise<FlashSale | null> {
  const t = at.getTime();
  return (
    (flashSalesJson as FlashSale[]).find(
      (f) => f.active && f.productSlug === productSlug && Date.parse(f.startsAt) <= t && Date.parse(f.endsAt) >= t && f.unitsSold < f.totalUnits,
    ) ?? null
  );
}

export async function getCurrencies(): Promise<Currency[]> {
  return currenciesJson as Currency[];
}

export async function getZones(): Promise<Zone[]> {
  return zonesJson as Zone[];
}

export async function getCountries(): Promise<Country[]> {
  return countriesJson as Country[];
}

export async function getCarriers(): Promise<Carrier[]> {
  return carriersJson as unknown as Carrier[];
}

export async function getSettings(): Promise<Settings> {
  return settingsJson;
}

// ---------- Content pages (S5) ----------
export type Policy = (typeof pagesJson.policies)[number];
export type FaqTopic = (typeof pagesJson.faq)[number];

export async function getPolicies(): Promise<Policy[]> {
  return pagesJson.policies;
}

export async function getPolicy(slug: string): Promise<Policy | null> {
  return pagesJson.policies.find((p) => p.slug === slug) ?? null;
}

export async function getFaq(): Promise<FaqTopic[]> {
  return pagesJson.faq;
}

export async function getAbout() {
  return pagesJson.about;
}

// ---------- Demo accounts (mock only; never real customers) ----------
export async function getDemoUsers(): Promise<DemoUser[]> {
  return usersJson as DemoUser[];
}

// ---------- Admin (M1, M2): mock back-office data, visual only ----------
export type AdminData = typeof adminJson;

export async function getAdminData(): Promise<AdminData> {
  return adminJson;
}
