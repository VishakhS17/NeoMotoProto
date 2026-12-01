// Shared domain types for the Neomoto prototype. These describe the shape of /data JSON today
// and are the contract a future database implementation of lib/data.ts must keep.

export type CollectionSlug =
  | "headlight"
  | "suspension"
  | "exhaust"
  | "fork-cartridge"
  | "disk-rotors"
  | "aux-lamps"
  | "rims"
  | "other-accessories";

export interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
}

export interface Variant {
  id: string;
  options: Record<string, string>;
  price: number;
  salePrice: number | null;
  stock: number;
}

export interface WholesaleTier {
  min: number;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  collection: CollectionSlug;
  price: number;
  salePrice: number | null;
  currency: "INR";
  description: string;
  highlights: string[];
  tags: string[];
  images: string[];
  ribbon: string | null;
  stock: number;
  maxPerOrder: number;
  weightGrams: number;
  hsn: string;
  gstRate: number;
  options: { name: string; values: string[] }[];
  variants: Variant[];
  wholesale: { moq: number; tiers: WholesaleTier[] } | null;
  rating: number | null;
  reviews: Review[];
  isPlaceholder: boolean;
  source: string | null;
  createdAt: string;
}

export interface Collection {
  slug: CollectionSlug;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  order: number;
}

export interface Brand {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  featured: boolean;
}

export interface Coupon {
  code: string;
  type: "percent" | "flat";
  value: number;
  minCart: number;
  maxDiscount: number | null;
  active: boolean;
  description: string;
  expires: string;
  collections?: CollectionSlug[];
}

export interface FlashSale {
  id: string;
  title: string;
  productSlug: string;
  flashPrice: number;
  perCustomerCap: number;
  totalUnits: number;
  unitsSold: number;
  startsAt: string;
  endsAt: string;
  active: boolean;
}

export interface Currency {
  code: "INR" | "USD" | "EUR" | "GBP";
  symbol: string;
  name: string;
  ratePerInr: number;
  locale: string;
  decimals: number;
}

export interface Zone {
  id: string;
  name: string;
  type: "domestic" | "international";
  countries: string[];
  rateInr: number | null;
  perKgInr?: number;
  freeAboveInr: number | null;
  etaDays: string;
  note?: string;
}

export interface Country {
  code: string;
  name: string;
  currency: Currency["code"];
  zone: string;
  postalLabel: string;
  postalPattern: string;
  regionLabel: string | null;
  phoneCode: string;
  taxIdLabel: string | null;
}

export interface Carrier {
  id: string;
  name: string;
  note: string;
  baseInr: number;
  perHalfKgInr: number;
  codFeeInr: number;
  codPercent: number;
  etaDays: [number, number];
  metroBonusDays: number;
  reliability: number;
  supportsCod: boolean;
}

export interface Address {
  id: string;
  label: string;
  name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pin: string;
  country: string;
  phone: string;
  default: boolean;
}

export interface DemoUser {
  id: string;
  role: "customer" | "owner" | "operations" | "support";
  name: string;
  email: string;
  phone: string;
  demoPassword: string;
  tradeAccount: { status: "pending" | "approved"; businessName: string; gstin: string; tier: string } | null;
  addresses: Address[];
}

