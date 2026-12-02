// Client-safe types for the commerce configuration (built on the server by lib/commerce.ts).
import type { Carrier, Country, Coupon, WholesaleTier, Zone } from "@/lib/types";
import type { CodRules, ShippingRules } from "@/lib/shipping";
import type { EmiSettings } from "@/components/product/EmiWidget";

export type ProductMeta = {
  slug: string;
  name: string;
  brandName: string;
  image: string;
  price: number;
  salePrice: number | null;
  collection: string;
  collectionName: string;
  weightGrams: number;
  hsn: string;
  gstRate: number;
  stock: number;
  variantStock: Record<string, number>;
  variants: { id: string; label: string; price: number; salePrice: number | null }[];
  maxPerOrder: number;
  flash: { title: string; cap: number; price: number; left: number; endsAt: string } | null;
  wholesale: { moq: number; tiers: WholesaleTier[] } | null;
  isPlaceholder: boolean;
};

export type StoreInfo = {
  name: string;
  tagline: string;
  legalName: string;
  gstin: string;
  address: string;
  stateCode: string;
  email: string;
  salesPhone: string;
  supportPhone: string;
  hours: string;
  copyright: string;
};

export type CommerceConfig = {
  products: Record<string, ProductMeta>;
  collectionNames: Record<string, string>;
  coupons: Coupon[];
  carriers: Carrier[];
  zones: Zone[];
  countries: Country[];
  shipping: ShippingRules & { originPin: string; volumetricDivisor: number };
  cod: CodRules;
  emi: EmiSettings;
  store: StoreInfo;
  dutiesNotice: string;
  whatsappNumber: string;
  /** A1: trade (tier) prices apply only when the trade lines reach this value. */
  tradeMinOrderInr: number;
};
