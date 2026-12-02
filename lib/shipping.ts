// A4 / I1 simulated shipping maths. Pure and client-safe so the product page and checkout agree.
// No courier API is called: rates come from data/carriers.json and data/zones.json.
import type { Carrier, Zone } from "@/lib/types";

export type ShippingRules = {
  freeAboveInr: number;
  flatBelowInr: number;
};

export type CodRules = {
  enabled: boolean;
  minInr: number;
  maxInr: number;
  feeInr: number;
  blockedCollections: string[];
  blockedPinPrefixes: string[];
};

const METRO_PREFIXES = ["11", "40", "56", "60", "70", "50"]; // Delhi, Mumbai, Bengaluru, Chennai, Kolkata, Hyderabad

export function checkPin(pin: string): { ok: true; metro: boolean } | { ok: false; reason: string } {
  if (!/^[1-9][0-9]{5}$/.test(pin)) return { ok: false, reason: "Enter a valid 6-digit PIN code." };
  if (pin.startsWith("9")) return { ok: false, reason: "We can't deliver to Army or Field Post PIN codes yet. Message us and we'll arrange it." };
  return { ok: true, metro: METRO_PREFIXES.includes(pin.slice(0, 2)) };
}

/** Why COD is unavailable for this order, or null if it is allowed. */
export function codBlockReason(rules: CodRules, opts: { valueInr: number; collections: string[]; pin?: string; collectionNames?: Record<string, string> }): string | null {
  if (!rules.enabled) return "Cash on delivery is switched off right now.";
  const blocked = opts.collections.find((c) => rules.blockedCollections.includes(c));
  if (blocked) return `COD isn't offered on ${opts.collectionNames?.[blocked] ?? blocked} parts. They're high-value and usually workshop-fitted, so we ship them prepaid.`;
  if (opts.valueInr < rules.minInr) return `COD needs an order of at least ₹${rules.minInr.toLocaleString("en-IN")}.`;
  if (opts.valueInr > rules.maxInr) return `COD is available up to ₹${rules.maxInr.toLocaleString("en-IN")} per order. Pay online or use EMI for larger orders.`;
  if (opts.pin && rules.blockedPinPrefixes.some((p) => opts.pin!.startsWith(p))) return "Our couriers don't collect cash in this PIN area. Prepaid delivery is still available.";
  return null;
}

export type CarrierQuote = {
  carrier: Carrier;
  /** What the courier charges Neomoto (shown in admin later). */
  costInr: number;
  /** What the shopper pays for this option. */
  chargeInr: number;
  codFeeInr: number;
  codAvailable: boolean;
  etaMin: number;
  etaMax: number;
  cheapest: boolean;
  fastest: boolean;
};

export function quoteCarriers(
  carriers: Carrier[],
  opts: { weightGrams: number; valueInr: number; payment: "prepaid" | "cod"; metro: boolean },
  rules: ShippingRules,
): CarrierQuote[] {
  const halves = Math.max(1, Math.ceil(opts.weightGrams / 500));
  const raw = carriers.map((c) => {
    const costInr = c.baseInr + c.perHalfKgInr * (halves - 1);
    const etaMin = Math.max(1, c.etaDays[0] + (opts.metro ? c.metroBonusDays : 0));
    const etaMax = Math.max(etaMin, c.etaDays[1] + (opts.metro ? c.metroBonusDays : 0));
    const codFeeInr = Math.round(c.codFeeInr + (c.codPercent / 100) * opts.valueInr);
    return { carrier: c, costInr, etaMin, etaMax, codFeeInr, codAvailable: c.supportsCod };
  });
  const cheapestCost = Math.min(...raw.map((r) => r.costInr));
  // The base option costs the flat rate (free over the threshold); faster options add their price difference.
  const baseCharge = opts.valueInr >= rules.freeAboveInr ? 0 : rules.flatBelowInr;
  const withCharge = raw.map((r) => ({
    ...r,
    chargeInr: baseCharge + (r.costInr - cheapestCost) + (opts.payment === "cod" && r.codAvailable ? r.codFeeInr : 0),
  }));
  const usable = withCharge.filter((q) => opts.payment === "prepaid" || q.codAvailable);
  const minCharge = Math.min(...usable.map((q) => q.chargeInr));
  const minEta = Math.min(...usable.map((q) => q.etaMax));
  return withCharge.map((q) => {
    const ok = opts.payment === "prepaid" || q.codAvailable;
    return { ...q, cheapest: ok && q.chargeInr === minCharge, fastest: ok && q.etaMax === minEta };
  });
}

/** I1: one flat zone rate for international orders (no live rates, no duty calculation). */
export function zoneRate(zone: Zone, weightGrams: number): number {
  const kg = Math.max(1, Math.ceil(weightGrams / 1000));
  return (zone.rateInr ?? 0) + (zone.perKgInr ?? 0) * (kg - 1);
}

/** "Fri, 6 Dec" for a delivery that leaves after a 1-day dispatch. */
export function deliveryDate(days: number, from = new Date()): string {
  const d = new Date(from);
  let added = 0;
  while (added < days + 1) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) added++; // couriers don't deliver on Sundays
  }
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}
