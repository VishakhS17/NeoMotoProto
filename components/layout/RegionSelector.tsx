"use client";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { cn } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";


/** Panel content: ship-to country + display currency (I1). Used in the header popover and the mobile drawer. */
export function RegionPanel({ onDone }: { onDone?: () => void }) {
  const { country, countries, setCountry, currency, currencies, setCurrency } = useCurrency();
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="ship-to" className="mb-1.5 block text-sm font-semibold text-ink">Ship to</label>
        <select
          id="ship-to"
          value={country?.code ?? "IN"}
          onChange={(e) => setCountry(e.target.value)}
          className="h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-[0.9375rem]"
        >
          {countries.map((c) => (
            <option key={c.code} value={c.code}>{c.name}</option>
          ))}
        </select>
        {country && country.code !== "IN" && (
          <p className="mt-1.5 text-xs text-ink-3">International orders ship by zone rate. Import duties are paid by the buyer on delivery.</p>
        )}
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold text-ink">Currency</legend>
        <div className="grid grid-cols-2 gap-2">
          {currencies.map((c) => (
            <button
              key={c.code}
              type="button"
              aria-pressed={c.code === currency.code}
              onClick={() => setCurrency(c.code)}
              className={cn(
                "flex h-11 items-center justify-between rounded-md border px-3 text-sm transition-colors",
                c.code === currency.code ? "border-brand bg-brand-tint font-semibold text-brand-strong" : "border-line-strong bg-surface text-ink hover:border-ink",
              )}
            >
              <span><span className="nums mr-1.5 inline-block w-3">{c.symbol}</span>{c.code}</span>
              {c.code === currency.code && <Check className="size-4" />}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="flex items-start gap-2 text-xs text-ink-3">
        <Badge tone="demo">Demo</Badge>
        <span>Prices are set in INR and converted at fixed demo rates.</span>
      </p>
      {onDone && (
        <button type="button" onClick={onDone} className="h-10 w-full rounded-md bg-ink text-sm font-semibold text-white hover:bg-brand">Done</button>
      )}
    </div>
  );
}

/** Header trigger: flag + currency code, opens a popover. */
export function RegionSelector({ className }: { className?: string }) {
  const { country, currency } = useCurrency();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  return (
    <div ref={wrap} className={cn("relative", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`Ship to ${country?.name ?? "India"}, currency ${currency.code}. Change`}
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-ink hover:bg-sunken"
      >
        <Globe className="size-4 text-ink-3" />
        {country && <span className="condensed text-xs font-bold uppercase tracking-wide text-ink-3">{country.code}</span>}
        <span className="nums">{currency.code}</span>
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="dialog" aria-label="Country and currency" className="absolute right-0 top-full z-50 mt-2 w-80 rounded-lg border border-line bg-surface p-4 shadow-pop">
          <RegionPanel onDone={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}
