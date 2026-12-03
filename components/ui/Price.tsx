"use client";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { cn, emiPerMonth, percentOff } from "@/lib/format";
import { Badge } from "./Badge";

type Size = "sm" | "md" | "lg";
const sizes: Record<Size, { now: string; was: string }> = {
  sm: { now: "text-[0.9375rem]", was: "text-xs" },
  md: { now: "text-lg", was: "text-sm" },
  lg: { now: "text-[1.625rem] md:text-[1.875rem]", was: "text-base" },
};

/** Splits a formatted amount ("₹7,71,515", "-$12.40") into sign, currency symbol and digits. */
export function splitMoney(text: string): { sign: string; symbol: string; digits: string } {
  const m = /^([-−]?)([^\d\-−]*)(.*)$/.exec(text.trim());
  return m ? { sign: m[1], symbol: m[2].trim(), digits: m[3] } : { sign: "", symbol: "", digits: text };
}

/**
 * Any already-formatted amount, set the Neomoto way: Orbitron 700 tabular digits, with the
 * currency sign in Archivo 600 (Orbitron has no ₹ glyph; £ $ € follow suit for consistency).
 * Use this instead of printing a formatted string, so every price looks the same.
 */
export function MoneyText({ value, className, symbolClassName }: { value: string; className?: string; symbolClassName?: string }) {
  const { sign, symbol, digits } = splitMoney(value);
  return (
    <span className={cn("tech whitespace-nowrap font-bold tracking-[0.01em]", className)}>
      {sign && <span className="font-sans">{sign === "-" ? "−" : sign}</span>}
      {symbol && <span className={cn("mr-[0.06em] font-sans font-semibold", symbolClassName)}>{symbol}</span>}
      {digits}
    </span>
  );
}

/** Orbitron text that may contain a currency sign: each ₹ $ € £ is set in Archivo (Orbitron has no ₹). */
export function TechText({ children }: { children: string }) {
  return (
    <>
      {children.split(/([₹$€£])/).map((part, i) => (/^[₹$€£]$/.test(part) ? <span key={i} className="font-sans font-semibold">{part}</span> : part))}
    </>
  );
}

/** An INR amount converted to the visitor's currency, rendered with MoneyText. */
export function Money({ inr, className }: { inr: number; className?: string }) {
  const { format } = useCurrency();
  return <MoneyText value={format(inr)} className={className} />;
}

/**
 * Price in INR (source of truth) shown in the visitor's chosen currency.
 * INR uses Indian grouping; all digits are tabular.
 */
export function Price({
  price,
  salePrice,
  size = "md",
  showBadge = true,
  emi,
  className,
}: {
  price: number;
  salePrice?: number | null;
  size?: Size;
  showBadge?: boolean;
  emi?: { minInr: number; annualRatePercent: number; months?: number } | null;
  className?: string;
}) {
  const { format, currency } = useCurrency();
  const now = salePrice && salePrice < price ? salePrice : price;
  const off = percentOff(price, salePrice);
  const s = sizes[size];
  return (
    <div className={cn("nums", className)}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <MoneyText value={format(now)} className={cn("text-ink", s.now)} />
        {off > 0 && (
          <>
            <s className={cn("text-ink-3", s.was)} aria-label={`was ${format(price)}`}>{format(price)}</s>
            {showBadge && <Badge tone="sale">{off}% off</Badge>}
          </>
        )}
      </div>
      {size === "lg" && currency.code === "INR" && <p className="mt-1 text-xs text-ink-3">Inclusive of GST</p>}
      {size === "lg" && currency.code !== "INR" && <p className="mt-1 text-xs text-ink-3">Approx. at fixed demo rate · charged in {currency.code}</p>}
      {emi && now >= emi.minInr && (
        <p className="mt-1 text-sm text-ink-2">
          or from <span className="font-semibold text-ink">{format(Math.ceil(emiPerMonth(now, emi.months ?? 12, emi.annualRatePercent)))}/month</span> with EMI
        </p>
      )}
    </div>
  );
}
