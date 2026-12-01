"use client";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { cn, emiPerMonth, percentOff } from "@/lib/format";
import { Badge } from "./Badge";

type Size = "sm" | "md" | "lg";
const sizes: Record<Size, { now: string; was: string }> = {
  sm: { now: "text-[0.9375rem]", was: "text-xs" },
  md: { now: "text-lg", was: "text-sm" },
  lg: { now: "font-display text-[1.75rem] md:text-[2rem] tracking-tight", was: "text-base" },
};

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
        <span className={cn("font-semibold text-ink", s.now)}>{format(now)}</span>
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
