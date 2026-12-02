import "server-only";
// Server-side assembly of the plain, serialisable commerce configuration the cart, checkout,
// orders and account screens need in the browser. Reads only through lib/data.ts.
import { getBrands, getCarriers, getCollections, getCountries, getCoupons, getFlashSales, getProducts, getSettings, getZones } from "@/lib/data";
import type { CommerceConfig, ProductMeta } from "@/lib/commerce-types";

export async function getCommerceConfig(at: Date = new Date()): Promise<CommerceConfig> {
  const [products, collections, brands, coupons, flashSales, carriers, zones, countries, settings] = await Promise.all([
    getProducts(),
    getCollections(),
    getBrands(),
    getCoupons(),
    getFlashSales(),
    getCarriers(),
    getZones(),
    getCountries(),
    getSettings(),
  ]);
  const t = at.getTime();
  const collectionNames = Object.fromEntries(collections.map((c) => [c.slug, c.name]));
  const meta: Record<string, ProductMeta> = {};
  for (const p of products) {
    const f = flashSales.find(
      (x) => x.active && x.productSlug === p.slug && Date.parse(x.startsAt) <= t && Date.parse(x.endsAt) >= t && x.unitsSold < x.totalUnits,
    );
    meta[p.slug] = {
      slug: p.slug,
      name: p.name,
      brandName: brands.find((b) => b.slug === p.brand)?.name ?? p.brand,
      image: p.images[0],
      price: p.price,
      salePrice: p.salePrice,
      collection: p.collection,
      collectionName: collectionNames[p.collection] ?? p.collection,
      weightGrams: p.weightGrams,
      hsn: p.hsn,
      gstRate: p.gstRate,
      stock: p.stock,
      variantStock: Object.fromEntries(p.variants.map((v) => [v.id, v.stock])),
      variants: p.variants.map((v) => ({ id: v.id, label: Object.values(v.options).join(" / "), price: v.price, salePrice: v.salePrice })),
      maxPerOrder: p.maxPerOrder,
      flash: f ? { title: f.title, cap: f.perCustomerCap, price: f.flashPrice, left: f.totalUnits - f.unitsSold, endsAt: f.endsAt } : null,
      wholesale: p.wholesale,
      isPlaceholder: p.isPlaceholder,
    };
  }
  return {
    products: meta,
    collectionNames,
    coupons,
    carriers,
    zones,
    countries,
    shipping: settings.shipping,
    cod: settings.cod,
    emi: settings.emi,
    store: settings.store,
    dutiesNotice: settings.international.dutiesNotice,
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || settings.whatsapp.number,
    tradeMinOrderInr: settings.wholesale.minOrderInr,
  };
}
