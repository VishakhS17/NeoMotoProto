"use client";
// Demo browser state shared across features. Everything here is mock data kept in localStorage.
import { createLocalStore } from "@/lib/local-store";

export type OutboxMail = {
  id: string;
  type: string;
  to: string;
  subject: string;
  createdAt: string;
  body: string;
  /** Delivery state for the C4 "email fails" scenario. Missing means sent. */
  status?: "sent" | "failed" | "retried";
  link?: { label: string; href: string };
};
/** U2: every simulated email lands here and is listed on /demo/outbox. */
export const outboxStore = createLocalStore<OutboxMail[]>("nm_outbox", []);

let mailSeq = 0;
export function sendDemoMail(mail: Omit<OutboxMail, "id" | "createdAt">) {
  const id = `mail-${Date.now()}-${mailSeq++}`;
  outboxStore.set((prev) => [{ ...mail, id, createdAt: new Date().toISOString() }, ...prev]);
  return id;
}

/** A1: the visitor's trade account (demo). null = none. */
export type TradeState = {
  status: "pending" | "approved";
  businessName: string;
  gstin: string;
  email: string;
  /** Set by the /wholesale application form. */
  id?: string;
  contact?: string;
  phone?: string;
  city?: string;
  type?: string;
  volume?: string;
  tier?: string;
  appliedAt?: string;
  approvedAt?: string;
} | null;
export const tradeStore = createLocalStore<TradeState>("nm_trade", null);

export type QuoteRequest = {
  id: string;
  productSlug: string;
  productName: string;
  variantLabel?: string;
  qty: number;
  businessName: string;
  gstin: string;
  email: string;
  pin: string;
  notes: string;
  createdAt: string;
  status: "received";
};
export const quoteStore = createLocalStore<QuoteRequest[]>("nm_quotes", []);

/** Reviews written in this browser. Shown only to the writer, marked "Awaiting moderation". */
export type LocalReview = { id: string; slug: string; author: string; rating: number; title: string; body: string; date: string };
export const localReviewStore = createLocalStore<LocalReview[]>("nm_reviews", []);

/** A4: last delivery estimate the shopper chose on a product page. Checkout preselects it. */
export type ShipPref = { pin: string; carrierId: string; payment: "prepaid" | "cod" } | null;
export const shipPrefStore = createLocalStore<ShipPref>("nm_ship_pref", null);

/** C1: the coupon code applied in the cart (validated again at checkout). */
export const couponStore = createLocalStore<string | null>("nm_coupon", null);

/**
 * C4 demo: stock overrides keyed by cart line key (slug or slug:variant). Used to simulate another
 * shopper buying the last unit, or an item selling out mid-checkout.
 */
export const stockOverrideStore = createLocalStore<Record<string, number>>("nm_stock_override", {});
