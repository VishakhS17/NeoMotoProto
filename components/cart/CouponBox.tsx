"use client";
import { useState } from "react";
import { Tag, X } from "lucide-react";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/lib/format";
import { applyCoupon, useCart } from "./useCart";

/** C1 coupon field: apply, remove, and a clear reason when a code doesn't work. */
export function CouponBox({ compact = false, showHints = true }: { compact?: boolean; showHints?: boolean }) {
  const { coupon, code, config } = useCart();
  const { format } = useCurrency();
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(!compact);
  const hints = config.coupons.filter((c) => c.active).slice(0, 3);

  if (coupon?.ok)
    return (
      <div className="flex items-center justify-between gap-2 rounded-md border border-success/30 bg-success-tint px-3 py-2 text-sm" data-testid="coupon-applied">
        <span className="min-w-0">
          <span className="inline-flex items-center gap-1.5 font-semibold text-success"><Tag className="size-4" />{coupon.coupon.code}</span>
          <span className="nums ml-1.5 text-ink-2">−{format(coupon.discount)} · {coupon.note}</span>
        </span>
        <button type="button" onClick={() => applyCoupon(null)} aria-label="Remove coupon" className="grid size-7 shrink-0 place-items-center rounded hover:bg-white"><X className="size-4" /></button>
      </div>
    );

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
        <Tag className="size-4" /> Have a coupon code?
      </button>
    );

  return (
    <div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (input.trim()) applyCoupon(input);
        }}
      >
        <label className="min-w-0 flex-1">
          <span className="sr-only">Coupon code</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="Coupon code"
            autoCapitalize="characters"
            aria-invalid={coupon != null && !coupon.ok}
            aria-describedby="coupon-msg"
            className="h-10 w-full rounded-md border border-line-strong bg-surface px-3 text-sm uppercase tracking-wide text-ink placeholder:normal-case placeholder:tracking-normal"
          />
        </label>
        <button type="submit" className={buttonClass("secondary", "sm", "h-10 !px-4")}>Apply</button>
      </form>
      <div id="coupon-msg" aria-live="polite">
        {coupon && !coupon.ok && code && (
          <p className="mt-1.5 flex items-center justify-between gap-2 text-xs font-semibold text-danger" data-testid="coupon-error">
            {coupon.reason}
            <button type="button" className="shrink-0 text-ink-3 underline" onClick={() => applyCoupon(null)}>Clear</button>
          </p>
        )}
      </div>
      {showHints && (
        <p className={cn("mt-2 flex flex-wrap items-center gap-1.5 text-xs text-ink-3")}>
          Demo codes:
          {[...hints.map((h) => h.code), "MONSOON15"].map((c) => (
            <button key={c} type="button" onClick={() => { setInput(c); applyCoupon(c); }} className="rounded border border-dashed border-line-strong px-1.5 py-0.5 font-semibold text-ink-2 hover:border-brand hover:text-brand">
              {c}
            </button>
          ))}
        </p>
      )}
    </div>
  );
}
