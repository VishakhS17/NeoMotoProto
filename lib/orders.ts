"use client";
// C2/C3/C4 demo orders. Orders live in this browser (localStorage key nm_orders). Every payment,
// webhook, courier and tracking event is simulated here and labelled as a demo in the UI.
import { createLocalStore } from "@/lib/local-store";
import { sendDemoMail } from "@/lib/demo-stores";
import type { Totals } from "@/lib/pricing";
import { formatMoney } from "@/lib/format";
import type { Currency } from "@/lib/types";

export type PaymentMethod = "upi" | "card" | "netbanking" | "emi" | "paylater" | "cod" | "intl_card";

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  upi: "UPI",
  card: "Credit or debit card",
  netbanking: "Netbanking",
  emi: "Card EMI",
  paylater: "Pay Later",
  cod: "Cash on delivery",
  intl_card: "International card",
};

export type OrderStatus =
  | "awaiting_payment" // order created, gateway not completed yet (stock held)
  | "payment_failed" // last attempt failed; can retry while the hold lasts
  | "payment_pending" // bank has not confirmed yet
  | "confirming" // gateway captured, waiting for the webhook (tab closed case)
  | "on_hold" // paid amount differs from the order total: needs a person
  | "paid"
  | "cod_confirmed"
  | "cancelled"
  | "refunded";

export type OrderLine = {
  key: string;
  slug: string;
  name: string;
  brandName: string;
  image: string;
  variantLabel?: string;
  qty: number;
  unitInr: number;
  mrpInr: number;
  hsn: string;
  gstRate: number;
  collection: string;
  weightGrams: number;
};

export type OrderAddress = {
  name: string;
  company?: string;
  line1: string;
  line2?: string;
  city: string;
  region?: string;
  postal: string;
  country: string;
  countryName: string;
  phone: string;
  taxId?: string;
};

export type OrderEvent = { at: string; who: "shopper" | "store" | "gateway" | "courier" | "email" | "admin"; text: string; tone?: "ok" | "warn" | "bad" };

export type Order = {
  id: string;
  number: string;
  createdAt: string;
  email: string;
  phone: string;
  guest: boolean;
  lines: OrderLine[];
  address: OrderAddress;
  gift: { message: string; hidePrices: boolean; wrap: boolean } | null;
  shipping: {
    type: "domestic" | "international";
    carrierId?: string;
    carrierName: string;
    etaMin: number;
    etaMax: number;
    chargeInr: number;
    zoneName?: string;
  };
  payment: {
    method: PaymentMethod;
    detail?: string; // bank and tenure, provider…
    status: "unpaid" | "paid" | "failed" | "pending" | "captured" | "cod" | "refunded";
    attempts: { at: string; outcome: string; ref: string }[];
    paidAt?: string;
    paidAmountInr?: number;
    emi?: { bank: string; tenure: number; monthly: number; noCost: boolean; interest: number };
  };
  coupon: { code: string; discountInr: number } | null;
  /** A1: placed by an approved trade account. tierKeys lists the lines billed at trade tier prices. */
  trade?: { businessName: string; gstin: string; savingsInr: number; tierKeys: string[] };
  totals: Totals;
  currency: { code: Currency["code"]; ratePerInr: number; symbol: string; locale: string; decimals: number };
  status: OrderStatus;
  holdUntil?: string;
  webhookDueAt?: string;
  events: OrderEvent[];
  fulfilment: { stage: number; stageTimes: (string | null)[]; awb?: string; trackingFails?: boolean; lastRefreshed?: string; courierNote?: string };
  refund?: { amountInr: number; ref: string; at: string; manual: boolean; note: string };
  demo?: boolean; // seeded or created by the failure-scenarios page
};

export const ordersStore = createLocalStore<Order[]>("nm_orders", []);

export const HOLD_MINUTES = 15;

export const TRACK_STAGES = ["Order placed", "Confirmed", "Packed", "Shipped", "Out for delivery", "Delivered"];

const iso = () => new Date().toISOString();
const ref = (p: string) => `${p}_${Math.random().toString(36).slice(2, 8).toUpperCase()}${Date.now().toString(36).slice(-4).toUpperCase()}`;

export function nextOrderNumber(): string {
  const all = ordersStore.read();
  const max = all.reduce((n, o) => Math.max(n, parseInt(o.number.replace(/\D/g, ""), 10) || 0), 10420);
  return `NM${max + 1}`;
}

export const money = (o: Pick<Order, "currency">, inr: number) => formatMoney(inr, { ...o.currency, name: o.currency.code });

export function findOrder(id: string): Order | null {
  return ordersStore.read().find((o) => o.id === id || o.number.toLowerCase() === id.toLowerCase()) ?? null;
}

export function updateOrder(id: string, fn: (o: Order) => Order) {
  ordersStore.set((prev) => prev.map((o) => (o.id === id ? fn(o) : o)));
}

export function addEvent(o: Order, e: Omit<OrderEvent, "at">): Order {
  return { ...o, events: [...o.events, { ...e, at: iso() }] };
}

export function saveOrder(o: Order) {
  ordersStore.set((prev) => [o, ...prev.filter((x) => x.id !== o.id)]);
}

// ---------- Lifecycle ----------
export function isPayable(o: Order) {
  return ["awaiting_payment", "payment_failed", "payment_pending"].includes(o.status) && o.payment.method !== "cod";
}

export function holdLeftMs(o: Order, now = Date.now()) {
  return o.holdUntil ? Date.parse(o.holdUntil) - now : 0;
}

/** Gateway attempt result. Idempotent for paid orders (a second success is logged and ignored). */
export function recordPayment(id: string, outcome: "success" | "fail" | "pending" | "closed", opts: { amountInr?: number; source?: string } = {}) {
  updateOrder(id, (o) => {
    const at = iso();
    const r = ref("pay");
    if (o.status === "paid" || o.status === "on_hold") {
      return addEvent(o, { who: "store", text: `Duplicate ${opts.source ?? "payment"} event ${r} ignored: order already ${o.status === "paid" ? "paid" : "on hold"}.`, tone: "warn" });
    }
    const attempts = [...o.payment.attempts, { at, outcome, ref: r }];
    if (outcome === "success") {
      const paid = opts.amountInr ?? o.totals.total;
      const mismatch = Math.abs(paid - o.totals.total) > 1;
      let next: Order = {
        ...o,
        status: mismatch ? "on_hold" : "paid",
        holdUntil: undefined,
        webhookDueAt: undefined,
        payment: { ...o.payment, status: "paid", attempts, paidAt: at, paidAmountInr: paid },
        fulfilment: stageTo(o.fulfilment, mismatch ? 0 : 1),
      };
      next = addEvent(next, { who: "gateway", text: `Payment ${r} captured: ${money(o, paid)} via ${METHOD_LABEL[o.payment.method]}${opts.source ? ` (${opts.source})` : ""}.`, tone: "ok" });
      if (mismatch) {
        next = addEvent(next, { who: "store", text: `Amount mismatch: expected ${money(o, o.totals.total)}, received ${money(o, paid)}. Order put on hold for a person to review; not shipped.`, tone: "bad" });
      } else {
        next = addEvent(next, { who: "store", text: "Order confirmed. Stock committed.", tone: "ok" });
        mailOrderConfirmation(next);
      }
      return next;
    }
    if (outcome === "fail") {
      const next = addEvent({ ...o, status: "payment_failed", payment: { ...o.payment, status: "failed", attempts } }, { who: "gateway", text: `Attempt ${attempts.length} failed (${r}): declined by the bank. Nothing was charged.`, tone: "bad" });
      mailPaymentFailed(next);
      return next;
    }
    if (outcome === "pending") {
      return addEvent({ ...o, status: "payment_pending", payment: { ...o.payment, status: "pending", attempts } }, { who: "gateway", text: `Attempt ${attempts.length} pending (${r}): the bank has not confirmed yet.`, tone: "warn" });
    }
    // closed: money captured at the gateway, but the shopper never came back to the store.
    return addEvent(
      { ...o, status: "confirming", webhookDueAt: new Date(Date.now() + 8000).toISOString(), payment: { ...o.payment, status: "captured", attempts } },
      { who: "gateway", text: `Payment ${r} captured, but the browser tab closed before returning to the store. Waiting for the gateway webhook.`, tone: "warn" },
    );
  });
}

function stageTo(f: Order["fulfilment"], stage: number): Order["fulfilment"] {
  const times = [...f.stageTimes];
  for (let i = 0; i <= stage; i++) times[i] = times[i] ?? iso();
  return { ...f, stage: Math.max(f.stage, stage), stageTimes: times };
}

/** Moves the shipment one step on (demo button on the order page). */
export function advanceShipment(id: string) {
  updateOrder(id, (o) => {
    if (!["paid", "cod_confirmed"].includes(o.status) || o.fulfilment.stage >= TRACK_STAGES.length - 1) return o;
    const stage = o.fulfilment.stage + 1;
    let next: Order = { ...o, fulfilment: { ...stageTo(o.fulfilment, stage), awb: o.fulfilment.awb ?? (stage >= 3 ? `${(o.shipping.carrierId ?? "INT").slice(0, 3).toUpperCase()}${Math.floor(1e9 + Math.random() * 9e9)}` : undefined) } };
    next = addEvent(next, { who: stage >= 3 ? "courier" : "store", text: TRACK_STAGES[stage] + (stage === 3 ? ` with ${o.shipping.carrierName}` : ""), tone: "ok" });
    if (stage === 3) mailShipped(next);
    if (stage === 5) {
      if (o.payment.method === "cod") next = { ...next, payment: { ...next.payment, status: "paid", paidAt: iso(), paidAmountInr: o.totals.total } };
      mailReviewRequest(next);
    }
    return next;
  });
}

/** Applies anything that has come due: webhooks for closed tabs, and expired stock holds. */
export function settleDue(now = Date.now()) {
  const due = ordersStore.read().filter(
    (o) => (o.status === "confirming" && o.webhookDueAt && Date.parse(o.webhookDueAt) <= now) || (["awaiting_payment", "payment_failed"].includes(o.status) && o.holdUntil && Date.parse(o.holdUntil) <= now),
  );
  for (const o of due) {
    if (o.status === "confirming") recordPayment(o.id, "success", { source: "webhook" });
    else releaseStock(o.id, "Payment not received within the 15-minute hold.");
  }
}

export function releaseStock(id: string, reason: string) {
  updateOrder(id, (o) =>
    addEvent({ ...o, status: "cancelled", holdUntil: undefined, payment: { ...o.payment, status: o.payment.status === "paid" ? "paid" : "failed" } }, { who: "store", text: `Order cancelled and held stock released. ${reason}`, tone: "warn" }),
  );
}

export function convertToCod(id: string) {
  updateOrder(id, (o) => {
    let next: Order = { ...o, status: "cod_confirmed", holdUntil: undefined, payment: { ...o.payment, method: "cod", status: "cod", detail: undefined, emi: undefined }, fulfilment: stageTo(o.fulfilment, 1) };
    next = addEvent(next, { who: "shopper", text: "Switched to cash on delivery after a failed online payment.", tone: "ok" });
    mailOrderConfirmation(next);
    return next;
  });
}

export function statusLabel(o: Order): { label: string; tone: "success" | "warning" | "danger" | "info" | "neutral" } {
  switch (o.status) {
    case "awaiting_payment": return { label: "Awaiting payment", tone: "warning" };
    case "payment_failed": return { label: "Payment failed", tone: "danger" };
    case "payment_pending": return { label: "Payment pending", tone: "warning" };
    case "confirming": return { label: "Confirming payment", tone: "info" };
    case "on_hold": return { label: "On hold · amount check", tone: "warning" };
    case "cancelled": return { label: "Cancelled", tone: "neutral" };
    case "refunded": return { label: "Refunded", tone: "info" };
    default: {
      if (o.fulfilment.stage >= 5) return { label: "Delivered", tone: "success" };
      if (o.fulfilment.stage >= 3) return { label: TRACK_STAGES[o.fulfilment.stage], tone: "info" };
      return { label: o.status === "cod_confirmed" ? "Confirmed · COD" : "Confirmed · paid", tone: "success" };
    }
  }
}

// ---------- Demo emails (U2) ----------
const lineList = (o: Order) => o.lines.map((l) => `• ${l.name}${l.variantLabel ? ` (${l.variantLabel})` : ""} × ${l.qty}  ${money(o, l.unitInr * l.qty)}`).join("\n");

export function mailOrderConfirmation(o: Order, status?: "sent" | "failed") {
  sendDemoMail({
    type: "order",
    to: o.email,
    subject: `Order ${o.number} confirmed`,
    status,
    link: { label: "View order", href: `/orders/${o.id}` },
    body: `Hi ${o.address.name.split(" ")[0]},\n\nThanks for riding with Neomoto. We've got your order ${o.number} and will pack it within 1–2 business days.\n\n${lineList(o)}\n\nTotal: ${money(o, o.totals.total)} · ${METHOD_LABEL[o.payment.method]}${o.payment.method === "cod" ? " (pay when it arrives)" : ""}\nShipping: ${o.shipping.carrierName}, ${o.shipping.etaMin}–${o.shipping.etaMax} days\nTo: ${o.address.line1}, ${o.address.city} ${o.address.postal}, ${o.address.countryName}\n\nYour GST invoice is on the order page.${o.guest ? `

Ordered as a guest? Set a password to see all your orders in one place.` : ""}`,
  });
}

function mailPaymentFailed(o: Order) {
  sendDemoMail({
    type: "payment",
    to: o.email,
    subject: `Payment for ${o.number} didn't go through`,
    link: { label: "Retry payment", href: `/orders/${o.id}` },
    body: `Hi ${o.address.name.split(" ")[0]},\n\nYour bank declined the payment for order ${o.number}. Nothing was charged.\n\nWe're holding your parts for ${HOLD_MINUTES} minutes from checkout. Retry with the same or another method from your order page.`,
  });
}

function mailShipped(o: Order) {
  sendDemoMail({
    type: "shipping",
    to: o.email,
    subject: `${o.number} is on its way`,
    link: { label: "Track order", href: `/orders/${o.id}` },
    body: `Your order left our Bengaluru workshop with ${o.shipping.carrierName}.\nAWB: ${o.fulfilment.awb ?? "pending"}\n\nTrack it any time from the order page.`,
  });
}

export function mailReviewRequest(o: Order) {
  const first = o.lines[0];
  sendDemoMail({
    type: "review",
    to: o.email,
    subject: `How's the ${first?.name ?? "new part"} riding?`,
    link: first ? { label: "Write a review", href: `/products/${first.slug}#reviews` } : undefined,
    body: `Hi ${o.address.name.split(" ")[0]},\n\nYour order ${o.number} was delivered. A quick review helps other riders choose the right part.\n\n${o.lines.map((l) => `• ${l.name}`).join("\n")}\n\nIt takes a minute and you can add a photo of your build.`,
  });
}

export function mailRefund(o: Order, amountInr: number, refNo: string) {
  sendDemoMail({
    type: "refund",
    to: o.email,
    subject: `Refund for ${o.number} processed`,
    link: { label: "View order", href: `/orders/${o.id}` },
    body: `We've refunded ${money(o, amountInr)} to your original payment method (reference ${refNo}). Banks usually show it within 5–7 business days.\n\nThis refund was processed by our team manually.`,
  });
}
