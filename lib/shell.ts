import "server-only";
// Builds the plain, serialisable data the site shell (header, menus, footer, search) needs.
// Everything comes through lib/data.ts.
import { getBrands, getCollections, getCountries, getProducts, getSettings } from "@/lib/data";
import type { Country } from "@/lib/types";

export type SearchItem = {
  slug: string;
  name: string;
  brandName: string;
  collection: string;
  collectionName: string;
  image: string;
  price: number;
  salePrice: number | null;
  terms: string;
};

export type ShellData = {
  collections: { slug: string; name: string; tagline: string; count: number; image: string }[];
  brands: { slug: string; name: string; count: number }[];
  featured: { slug: string; name: string; image: string; caption: string } | null;
  search: SearchItem[];
  popularSearches: string[];
  announcements: { text: string; href?: string }[];
  freeShippingInr: number;
  store: {
    email: string;
    salesPhone: string;
    supportPhone: string;
    address: string;
    hours: string;
    copyright: string;
    tagline: string;
  };
  whatsappNumber: string;
  countries: Country[];
};

export async function getShellData(): Promise<ShellData> {
  const [products, collections, brands, settings, countries] = await Promise.all([
    getProducts(),
    getCollections(),
    getBrands(),
    getSettings(),
    getCountries(),
  ]);
  const brandName = (slug: string) => brands.find((b) => b.slug === slug)?.name ?? slug;
  const collName = (slug: string) => collections.find((c) => c.slug === slug)?.name ?? slug;
  const featuredProduct = products.find((p) => p.slug === "neo-performance-suspension-super-meteor-shotgun-650") ?? products[0];

  return {
    collections: collections.map((c) => ({
      slug: c.slug,
      name: c.name,
      tagline: c.tagline,
      image: c.heroImage,
      count: products.filter((p) => p.collection === c.slug).length,
    })),
    brands: brands.map((b) => ({ slug: b.slug, name: b.name, count: products.filter((p) => p.brand === b.slug).length })),
    featured: featuredProduct
      ? { slug: featuredProduct.slug, name: featuredProduct.name, image: featuredProduct.images[0], caption: "New launch" }
      : null,
    search: products.map((p) => ({
      slug: p.slug,
      name: p.name,
      brandName: brandName(p.brand),
      collection: p.collection,
      collectionName: collName(p.collection),
      image: p.images[0],
      price: p.price,
      salePrice: p.salePrice,
      terms: [p.name, brandName(p.brand), collName(p.collection), ...p.tags].join(" ").toLowerCase(),
    })),
    popularSearches: ["Super Meteor 650", "Exhaust", "Intercom", "Duke headlight", "Handguard", "Phone holder"],
    announcements: settings.announcements,
    freeShippingInr: settings.shipping.freeAboveInr,
    store: settings.store,
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || settings.whatsapp.number,
    countries,
  };
}
