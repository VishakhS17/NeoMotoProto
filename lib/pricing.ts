// Cart maths shared by the cart drawer, cart page, checkout, orders and invoices. Pure and client-safe.
// All amounts are INR and GST-inclusive (Indian retail prices include GST).
import type { Coupon } from "@/lib/types";
import type { CommerceConfig, ProductMeta } from "@/lib/commerce-types";
import type { CartLine } from "@/components/providers/ShopProvider";
import { emiPerMonth } from "@/lib/format";

export type LineIssue = { kind: "soldout" | "short" | "low"; message: string; blocking: boolean; stock: number };

export type PricedLine = CartLine & {
  meta: ProductMeta | null;
  unit: number;
  amount: number;
  stockNow: number;
  cap: number;
  issue: LineIssue | null;
  flash: ProductMeta["flash"];
  /** A1: trade pricing state for an approved trade account (null for retail shoppers or parts outside the programme). */
  trade: {
    moq: number;
    retailUnit: number;
    tierUnit: number | null; // tier price for this quantity (null below the MOQ)
    applied: boolean; // tier price used for this line
    next: { min: number; price: number } | null; // next tier up
    blockedByMin: boolean; // tier reached, but the trade order minimum is not met
  } | null;
};

/** The trade price per unit for a quantity, or null below the MOQ. */
export function tierPrice(tiers: { min: number; price: number }[], qty: number): number | null {
  const t = tiers.filter((x) => qty >= x.min).sort((a, b) => b.min - a.min)[0];
  return t ? t.price : null;
}

export const lineUnit = (l: Pick<CartLine, "price" | "salePrice">) => (l.salePrice && l.salePrice < l.price ? l.salePrice : l.price);

/** Current stock for a cart line: demo override first, then the catalogue, then what was stored at add time. */
export function stockFor(line: CartLine, meta: ProductMeta | null, overrides: Record<string, number>): number {
  if (overrides[line.key] != null) return overrides[line.key];
  if (meta) return line.variantId ? (meta.variantStock[line.variantId] ?? line.stock) : meta.stock;
  return line.stock;
}

/**
 * Prices the cart against the live catalogue. With `tradeApproved`, parts in the trade programme
 * get no per-order cap (stock only) and tier prices once the line reaches the MOQ, provided the
 * trade lines together reach the trade order minimum (config.tradeMinOrderInr).
 */
export function priceLines(cart: CartLine[], config: CommerceConfig, overrides: Record<string, number> = {}, tradeApproved = false): PricedLine[] {
  const lines = cart.map((l): PricedLine => {
    const meta = config.products[l.slug] ?? null;
    const stockNow = stockFor(l, meta, overrides);
    const flash = meta?.flash ?? null;
    const ws = tradeApproved && meta?.wholesale && !flash ? meta.wholesale : null;
    const perOrder = ws ? 999 : flash ? Math.min(l.maxPerOrder || 99, flash.cap) : l.maxPerOrder || 99;
    const cap = Math.max(0, Math.min(perOrder, stockNow));
    let issue: LineIssue | null = null;
    if (stockNow <= 0) issue = { kind: "soldout", stock: 0, blocking: true, message: "Sold out since you added it. Remove it to continue." };
    else if (l.qty > stockNow) issue = { kind: "short", stock: stockNow, blocking: true, message: `Only ${stockNow} left now. Reduce the quantity to continue.` };
    else if (stockNow <= 3) issue = { kind: "low", stock: stockNow, blocking: false, message: `Only ${stockNow} left in stock` };
    const retailUnit = lineUnit(l);
    const tierUnit = ws ? tierPrice(ws.tiers, l.qty) : null;
    const applied = tierUnit != null && tierUnit < retailUnit;
    const unit = applied ? tierUnit! : retailUnit;
    const trade = ws
      ? { moq: ws.moq, retailUnit, tierUnit, applied, next: ws.tiers.filter((t) => t.min > l.qty).sort((a, b) => a.min - b.min)[0] ?? null, blockedByMin: false }
      : null;
    return { ...l, meta, unit, amount: unit * l.qty, stockNow, cap, issue, flash, trade };
  });
  // Trade order minimum: if the tier-priced lines don't reach it, they fall back to retail prices.
  const tierValue = lines.reduce((n, l) => n + (l.trade?.applied ? l.amount : 0), 0);
  if (tierValue > 0 && tierValue < config.tradeMinOrderInr) {
    return lines.map((l) =>
      l.trade?.applied ? { ...l, unit: l.trade.retailUnit, amount: l.trade.retailUnit * l.qty, trade: { ...l.trade, applied: false, blockedByMin: true } } : l,
    );
  }
  return lines;
}

/** A1 summary for the cart: how much the trade account saves and whether the minimum is met. */
export function tradeSummary(lines: PricedLine[], minInr: number) {
  const tradeLines = lines.filter((l) => l.trade);
  const savings = lines.reduce((n, l) => n + (l.trade?.applied ? (l.trade.retailUnit - l.unit) * l.qty : 0), 0);
  const blocked = lines.some((l) => l.trade?.blockedByMin);
  const tierValue = lines.reduce((n, l) => n + (l.trade?.blockedByMin || l.trade?.applied ? (l.trade.tierUnit ?? 0) * l.qty : 0), 0);
  return { has: tradeLines.length > 0, savings, blocked, shortBy: blocked ? Math.max(0, minInr - tierValue) : 0 };
}

// ---------- Coupons ----------
export type CouponResult =
  | { ok: true; coupon: Coupon; discount: number; eligibleKeys: string[]; note: string }
  | { ok: false; reason: string };

export function evaluateCoupon(code: string, coupons: Coupon[], lines: PricedLine[], now = new Date()): CouponResult {
  const c = coupons.find((x) => x.code.toUpperCase() === code.trim().toUpperCase());
  if (!c) return { ok: false, reason: `"${code.trim().toUpperCase()}" isn't a valid code.` };
  if (!c.active || Date.parse(c.expires + "T23:59:59+05:30") < now.getTime()) return { ok: false, reason: `${c.code} has expired.` };
  const eligible = c.collections ? lines.filter((l) => l.meta && c.collections!.includes(l.meta.collection as never)) : lines;
  if (!eligible.length) return { ok: false, reason: `${c.code} applies only to ${c.collections!.join(", ")} parts.` };
  const base = eligible.reduce((n, l) => n + l.amount, 0);
  const subtotal = lines.reduce((n, l) => n + l.amount, 0);
  if (subtotal < c.minCart) return { ok: false, reason: `${c.code} needs a cart of ₹${c.minCart.toLocaleString("en-IN")} or more. Add ₹${(c.minCart - subtotal).toLocaleString("en-IN")}.` };
  let discount = c.type === "percent" ? Math.round((base * c.value) / 100) : Math.min(c.value, base);
  if (c.maxDiscount != null) discount = Math.min(discount, c.maxDiscount);
  return { ok: true, coupon: c, discount, eligibleKeys: eligible.map((l) => l.key), note: c.description };
}

// ---------- Totals and GST ----------
export type TaxRow = {
  label: string;
  hsn: string;
  rate: number;
  qty: number;
  gross: number; // GST-inclusive amount after discount
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
};

export type Totals = {
  subtotal: number;
  discount: number;
  shipping: number;
  codFee: number;
  giftWrap: number;
  total: number;
  taxable: number;
  tax: number;
  supply: "intra" | "inter" | "export";
  rows: TaxRow[];
};

export const GIFT_WRAP_INR = 99;
export const SAC_SHIPPING = "996812";
export const HSN_GIFT_WRAP = "4819";

const r2 = (n: number) => Math.round(n * 100) / 100;

function taxRow(label: string, hsn: string, rate: number, qty: number, gross: number, supply: Totals["supply"]): TaxRow {
  if (supply === "export") return { label, hsn, rate: 0, qty, gross, taxable: r2(gross), cgst: 0, sgst: 0, igst: 0 };
  const taxable = r2(gross / (1 + rate / 100));
  const tax = r2(gross - taxable);
  return supply === "intra"
    ? { label, hsn, rate, qty, gross, taxable, cgst: r2(tax / 2), sgst: r2(tax - r2(tax / 2)), igst: 0 }
    : { label, hsn, rate, qty, gross, taxable, cgst: 0, sgst: 0, igst: tax };
}

/**
 * Order totals with a GST breakdown. Supply is intra-state (CGST + SGST) when shipping within the
 * store's state, inter-state (IGST) elsewhere in India, and a zero-rated export abroad (placeholder
 * assumption: export under LUT, see HUMAN_TASKS.md).
 */
export function computeTotals(opts: {
  lines: { key: string; name: string; qty: number; amount: number; hsn: string; gstRate: number }[];
  discount?: { amount: number; eligibleKeys: string[] } | null;
  shipping?: number;
  codFee?: number;
  giftWrap?: boolean;
  supply: Totals["supply"];
}): Totals {
  const subtotal = opts.lines.reduce((n, l) => n + l.amount, 0);
  const disc = opts.discount ?? null;
  const eligibleBase = disc ? opts.lines.filter((l) => disc.eligibleKeys.includes(l.key)).reduce((n, l) => n + l.amount, 0) : 0;
  const rows: TaxRow[] = opts.lines.map((l) => {
    const share = disc && eligibleBase > 0 && disc.eligibleKeys.includes(l.key) ? (disc.amount * l.amount) / eligibleBase : 0;
    return taxRow(l.name, l.hsn, l.gstRate, l.qty, r2(l.amount - share), opts.supply);
  });
  const shipping = opts.shipping ?? 0;
  const codFee = opts.codFee ?? 0;
  const giftWrap = opts.giftWrap ? GIFT_WRAP_INR : 0;
  if (shipping > 0) rows.push(taxRow("Shipping", SAC_SHIPPING, 18, 1, shipping, opts.supply));
  if (codFee > 0) rows.push(taxRow("Cash on delivery fee", SAC_SHIPPING, 18, 1, codFee, opts.supply));
  if (giftWrap > 0) rows.push(taxRow("Gift wrap", HSN_GIFT_WRAP, 18, 1, giftWrap, opts.supply));
  const discount = disc?.amount ?? 0;
  const total = subtotal - discount + shipping + codFee + giftWrap;
  const taxable = r2(rows.reduce((n, r) => n + r.taxable, 0));
  const tax = r2(rows.reduce((n, r) => n + r.cgst + r.sgst + r.igst, 0));
  return { subtotal, discount, shipping, codFee, giftWrap, total, taxable, tax, supply: opts.supply, rows };
}

// ---------- EMI at checkout (A3) ----------
export type EmiPlan = { tenure: number; monthly: number; interest: number; noCost: boolean };

export function emiPlans(totalInr: number, collections: string[], emi: CommerceConfig["emi"], bankRate: number) {
  const eligible = totalInr >= emi.minInr;
  const noCostEligible =
    eligible && totalInr >= emi.noCostOffer.minInr && collections.some((c) => emi.noCostOffer.collections.includes(c));
  const plans: EmiPlan[] = emi.tenures.map((t) => {
    const monthly = emiPerMonth(totalInr, t, bankRate);
    const interest = Math.round(monthly * t - totalInr);
    const noCost = noCostEligible && emi.noCostOffer.tenures.includes(t);
    // No-cost EMI: the bank's interest is given back as an instant discount, so the shopper pays the order total.
    return { tenure: t, monthly: noCost ? Math.ceil(totalInr / t) : Math.ceil(monthly), interest, noCost };
  });
  return { eligible, noCostEligible, plans };
}
