"use client";
// A1 trade-account lifecycle for the demo: apply → pending → approved (automatically after a few
// seconds, or by hand from /admin/wholesale). Kept in this browser (nm_trade); emails go to the outbox.
import { sendDemoMail, tradeStore, type TradeState } from "@/lib/demo-stores";

export const AUTO_APPROVE_MS = 6000;

export const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export type TradeApplication = {
  businessName: string;
  contact: string;
  email: string;
  phone: string;
  gstin: string;
  city: string;
  type: string;
  volume: string;
};

export function applyForTrade(a: TradeApplication): NonNullable<TradeState> {
  const t: NonNullable<TradeState> = {
    ...a,
    gstin: a.gstin.trim().toUpperCase(),
    status: "pending",
    id: `TA-${String(Date.now()).slice(-5)}`,
    appliedAt: new Date().toISOString(),
  };
  tradeStore.set(t);
  sendDemoMail({
    type: "trade",
    to: t.email,
    subject: `Trade application ${t.id} received`,
    link: { label: "Check status", href: "/wholesale#apply" },
    body: `Hi ${a.contact.split(" ")[0] || "there"},\n\nThanks for applying for a Neomoto trade account for ${t.businessName} (GSTIN ${t.gstin}).\n\nOur trade desk checks the GSTIN and business details within one business day. In this demo the check is simulated and approves automatically.`,
  });
  return t;
}

export function approveTrade(by: "auto" | "admin" = "auto", tier = "Workshop") {
  const t = tradeStore.read();
  if (!t || t.status === "approved") return;
  tradeStore.set({ ...t, status: "approved", tier, approvedAt: new Date().toISOString() });
  sendDemoMail({
    type: "trade",
    to: t.email,
    subject: `Your Neomoto trade account is active`,
    link: { label: "Shop trade parts", href: "/wholesale#programme" },
    body: `Good news: ${t.businessName} is approved as a ${tier} trade account${by === "admin" ? " by our trade desk" : ""}.\n\nWhat changes:\n• Tier prices apply in your cart once a part reaches its MOQ\n• Retail per-order limits are lifted on trade parts\n• Invoices are B2B GST invoices with GSTIN ${t.gstin}, so you can claim input tax credit\n\nTrade orders start from ₹15,000.`,
  });
}

export function rejectTrade(reason: string) {
  const t = tradeStore.read();
  if (!t) return;
  tradeStore.set(null);
  sendDemoMail({
    type: "trade",
    to: t.email,
    subject: `About your trade application ${t.id ?? ""}`.trim(),
    body: `Hi,\n\nWe couldn't approve the trade account for ${t.businessName} yet: ${reason}\n\nReply to this email or apply again with the corrected details.`,
  });
}
