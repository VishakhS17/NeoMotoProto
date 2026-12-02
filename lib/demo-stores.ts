"use client";
// Demo browser state shared across features. Everything here is mock data kept in localStorage.
import { createLocalStore } from "@/lib/local-store";

export type OutboxMail = { id: string; type: string; to: string; subject: string; createdAt: string; body: string };
/** U2: every simulated email lands here and is listed on /demo/outbox. */
export const outboxStore = createLocalStore<OutboxMail[]>("nm_outbox", []);

export function sendDemoMail(mail: Omit<OutboxMail, "id" | "createdAt">) {
  outboxStore.set((prev) => [{ ...mail, id: `mail-${Date.now()}`, createdAt: new Date().toISOString() }, ...prev]);
}

/** A1: the visitor's trade account (demo). null = none. */
export type TradeState = { status: "pending" | "approved"; businessName: string; gstin: string; email: string } | null;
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
