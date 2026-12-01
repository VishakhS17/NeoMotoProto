// Client-safe formatting helpers. Prices are stored in INR; other currencies are fixed-rate demo conversions.
import type { Currency } from "@/lib/types";

export const INR: Currency = { code: "INR", symbol: "₹", name: "Indian Rupee", ratePerInr: 1, locale: "en-IN", decimals: 0 };

/** Indian digit grouping: 771515 -> "7,71,515" */
export function groupIndian(n: number, decimals = 0): string {
  return n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function convert(inr: number, currency: Currency = INR): number {
  return inr * currency.ratePerInr;
}

export function formatMoney(inr: number, currency: Currency = INR): string {
  const v = convert(inr, currency);
  if (currency.code === "INR") return `₹${groupIndian(Math.round(v))}`;
  return `${currency.symbol}${v.toLocaleString(currency.locale, { minimumFractionDigits: currency.decimals, maximumFractionDigits: currency.decimals })}`;
}

export function percentOff(price: number, sale: number | null | undefined): number {
  if (!sale || sale >= price) return 0;
  return Math.round(((price - sale) / price) * 100);
}

/** Standard reducing-balance EMI (monthly). */
export function emiPerMonth(principal: number, months: number, annualRatePercent: number): number {
  const r = annualRatePercent / 12 / 100;
  if (r === 0) return principal / months;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
