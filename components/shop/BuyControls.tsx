"use client";
import { Minus, Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/format";
import { optionAvailable } from "@/lib/variants";

/** Option chips for a product's variants. Sold-out combinations are struck through but still selectable to explain why. */
export function VariantPicker({
  product,
  selection,
  onChange,
  size = "md",
}: {
  product: Pick<Product, "options" | "variants" | "price" | "salePrice" | "stock" | "maxPerOrder">;
  selection: Record<string, string>;
  onChange: (next: Record<string, string>) => void;
  size?: "sm" | "md";
}) {
  if (!product.options.length) return null;
  return (
    <div className="space-y-4">
      {product.options.map((o) => (
        <fieldset key={o.name}>
          <legend className="mb-2 text-sm text-ink-2">
            {o.name}: <span className="font-semibold text-ink">{selection[o.name]}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {o.values.map((val) => {
              const on = selection[o.name] === val;
              const ok = optionAvailable(product, selection, o.name, val);
              return (
                <button
                  key={val}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange({ ...selection, [o.name]: val })}
                  className={cn(
                    "rounded-md border px-3 text-sm transition-colors",
                    size === "sm" ? "h-9" : "h-10 px-3.5",
                    on ? "border-ink bg-ink font-semibold text-white" : "border-line-strong bg-surface text-ink hover:border-ink",
                    !ok && !on && "text-ink-3 line-through decoration-ink-3/60",
                  )}
                >
                  {val}
                  {!ok && <span className="sr-only"> (sold out)</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

/** Quantity stepper capped at min(per-order limit, stock). */
export function QtyStepper({ value, max, onChange, label = "Quantity" }: { value: number; max: number; onChange: (n: number) => void; label?: string }) {
  const clamp = (n: number) => Math.max(1, Math.min(Math.max(1, max), n));
  return (
    <div className="nums inline-flex h-11 items-stretch rounded-md border border-line-strong bg-surface" role="group" aria-label={label}>
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(clamp(value - 1))} className="grid w-10 place-items-center text-ink hover:bg-sunken disabled:text-ink-3/50">
        <Minus className="size-4" />
      </button>
      <input
        aria-label={label}
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
          onChange(clamp(Number.isFinite(n) ? n : 1));
        }}
        className="w-11 border-x border-line bg-transparent text-center font-semibold text-ink outline-none focus-visible:bg-brand-tint"
      />
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(clamp(value + 1))} className="grid w-10 place-items-center text-ink hover:bg-sunken disabled:text-ink-3/50">
        <Plus className="size-4" />
      </button>
    </div>
  );
}
