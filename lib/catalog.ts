import "server-only";
// Server-side assembly of listing data (S2/S3). Reads only through lib/data.ts.
import { getBrands, getCollections, getProducts } from "@/lib/data";
import { toListingItems } from "@/lib/cards";
import { CURATED } from "@/lib/curated";
import type { Product } from "@/lib/types";

export async function getListingData(filter?: (p: Product) => boolean) {
  const [products, brands, collections] = await Promise.all([getProducts(), getBrands(), getCollections()]);
  const scope = filter ? products.filter(filter) : products;
  return {
    items: toListingItems(scope, brands, collections),
    collections: collections.map((c) => ({ slug: c.slug, name: c.name })),
    brands: brands.map((b) => ({ slug: b.slug, name: b.name })),
    curated: CURATED.map((c) => ({ slug: c.slug, name: c.name })),
  };
}

export const POPULAR_SEARCHES = ["Super Meteor 650", "Exhaust", "Intercom", "Duke headlight", "Handguard", "Phone holder"];
