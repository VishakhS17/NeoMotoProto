"use client";
// Builds realistic demo orders from the catalogue, for the failure-scenarios page (C4) and for the
// seeded order history of demo accounts (U1). Mock data only.
import type { CommerceConfig } from "@/lib/commerce-types";
import { computeTotals } from "@/lib/pricing";
import { quoteCarriers } from "@/lib/shipping";
import { nextOrderNumber, saveOrder, TRACK_STAGES, type Order, type PaymentMethod } from "@/lib/orders";

export function makeDemoOrder(
  config: CommerceConfig,
  opts: {
    items: { slug: string; qty?: number }[];
    method?: PaymentMethod;
    status?: Order["status"];
    stage?: number;
    email?: string;
    name?: string;
    daysAgo?: number;
    carrierId?: string;
  },
): Order {
  const created = new Date(Date.now() - (opts.daysAgo ?? 0) * 86400000);
  const lines = opts.items
    .map(({ slug, qty = 1 }) => {
      const m = config.products[slug];
      if (!m) return null;
      const unit = m.salePrice && m.salePrice < m.price ? m.salePrice : m.price;
      return { key: slug, slug, name: m.name, brandName: m.brandName, image: m.image, qty, unitInr: unit, mrpInr: m.price, hsn: m.hsn, gstRate: m.gstRate, collection: m.collection, weightGrams: m.weightGrams };
    })
    .filter((x): x is NonNullable<typeof x> => !!x);
  const value = lines.reduce((n, l) => n + l.unitInr * l.qty, 0);
  const weight = lines.reduce((n, l) => n + l.weightGrams * l.qty, 0);
  const quotes = quoteCarriers(config.carriers, { weightGrams: weight, valueInr: value, payment: "prepaid", metro: true }, config.shipping);
  const q = quotes.find((x) => x.carrier.id === (opts.carrierId ?? "swiftship")) ?? quotes[0];
  const method = opts.method ?? "upi";
  const codFee = method === "cod" ? q.codFeeInr : 0;
  const totals = computeTotals({
    lines: lines.map((l) => ({ key: l.key, name: l.name, qty: l.qty, amount: l.unitInr * l.qty, hsn: l.hsn, gstRate: l.gstRate })),
    shipping: q.chargeInr,
    codFee,
    supply: "intra",
  });
  const stage = opts.stage ?? 0;
  const status = opts.status ?? "awaiting_payment";
  const times = TRACK_STAGES.map((_, i) => (i <= stage ? new Date(created.getTime() + i * 26 * 3600000).toISOString() : null));
  const name = opts.name ?? "Demo Shopper";
  return {
    id: `ord_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    number: nextOrderNumber(),
    createdAt: created.toISOString(),
    email: opts.email ?? "demo.shopper@example.com",
    phone: "+91 90000 00009",
    guest: !opts.email,
    lines,
    address: { name, line1: "12, 4th Cross, Indiranagar", line2: "HAL 2nd Stage", city: "Bengaluru", region: "Karnataka", postal: "560038", country: "IN", countryName: "India", phone: "+91 90000 00009" },
    gift: null,
    shipping: { type: "domestic", carrierId: q.carrier.id, carrierName: q.carrier.name, etaMin: q.etaMin, etaMax: q.etaMax, chargeInr: q.chargeInr },
    payment: {
      method,
      status: status === "paid" ? "paid" : method === "cod" ? "cod" : "unpaid",
      attempts: status === "paid" ? [{ at: created.toISOString(), outcome: "success", ref: `pay_DEMO${Math.floor(Math.random() * 1e6)}` }] : [],
      paidAt: status === "paid" ? created.toISOString() : undefined,
      paidAmountInr: status === "paid" ? totals.total : undefined,
    },
    coupon: null,
    totals,
    currency: { code: "INR", ratePerInr: 1, symbol: "₹", locale: "en-IN", decimals: 0 },
    status,
    holdUntil: status === "awaiting_payment" ? new Date(Date.now() + 15 * 60000).toISOString() : undefined,
    events: [{ at: created.toISOString(), who: "shopper", text: `Order placed · ${method.toUpperCase()}` }],
    fulfilment: { stage, stageTimes: times, awb: stage >= 3 ? `${q.carrier.id.slice(0, 3).toUpperCase()}${Math.floor(1e9 + Math.random() * 9e9)}` : undefined },
    demo: true,
  };
}

export function createDemoOrder(config: CommerceConfig, opts: Parameters<typeof makeDemoOrder>[1]): Order {
  const o = makeDemoOrder(config, opts);
  saveOrder(o);
  return o;
}
