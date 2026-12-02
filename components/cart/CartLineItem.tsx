"use client";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Minus, Plus, Timer, Trash2 } from "lucide-react";
import { useShop } from "@/components/providers/ShopProvider";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { cn } from "@/lib/format";
import type { PricedLine } from "@/lib/pricing";

/** One cart line: quantity (capped), remove, stock warnings and the flash-sale cap message (C1). */
export function CartLineItem({ line: l, onNavigate, size = "sm" }: { line: PricedLine; onNavigate?: () => void; size?: "sm" | "lg" }) {
  const { setQty, removeLine } = useShop();
  const { format } = useCurrency();
  const big = size === "lg";
  const atCap = l.qty >= l.cap && l.cap > 0;
  return (
    <li className={cn("flex gap-3", big ? "py-5" : "p-4")} data-testid="cart-line">
      <Link href={`/products/${l.slug}`} onClick={onNavigate} className={cn("relative shrink-0 overflow-hidden rounded-md border border-line bg-surface", big ? "size-24 md:size-28" : "size-20")}>
        <Image src={l.image} unoptimized={l.image.endsWith(".svg")} alt="" fill sizes="112px" className={cn("object-contain p-1.5", l.issue?.kind === "soldout" && "opacity-40 grayscale")} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow !text-[0.6875rem] !text-ink-3">{l.brandName}</p>
            <Link href={`/products/${l.slug}`} onClick={onNavigate} className={cn("line-clamp-2 font-semibold leading-snug hover:text-brand", big ? "text-[0.9375rem]" : "text-sm")}>{l.name}</Link>
            {l.variantLabel && <p className="text-xs text-ink-3">{l.variantLabel}</p>}
            {big && (
              <p className="nums mt-1 text-sm text-ink-2">
                {format(l.unit)} each{l.salePrice && l.salePrice < l.price && <span className="ml-1.5 text-xs text-ink-3 line-through">{format(l.price)}</span>}
              </p>
            )}
          </div>
          {big && <span className="nums shrink-0 font-display text-lg font-semibold">{format(l.amount)}</span>}
        </div>

        {l.flash && (
          <p className="mt-1.5 inline-flex items-center gap-1 rounded bg-brand-tint px-1.5 py-0.5 text-xs font-semibold text-brand-strong" data-testid="flash-cap">
            <Timer className="size-3.5" /> {l.flash.title}: limit {l.flash.cap} per customer
          </p>
        )}

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex h-9 items-center rounded-md border border-line-strong bg-surface">
            <button type="button" aria-label={`Decrease quantity of ${l.name}`} onClick={() => setQty(l.key, l.qty - 1)} className="grid size-9 place-items-center hover:text-brand"><Minus className="size-4" /></button>
            <span className="nums w-7 text-center text-sm font-semibold" aria-live="polite">{l.qty}</span>
            <button type="button" aria-label={`Increase quantity of ${l.name}`} disabled={atCap || l.cap === 0} onClick={() => setQty(l.key, l.qty + 1)} className="grid size-9 place-items-center hover:text-brand disabled:opacity-35"><Plus className="size-4" /></button>
          </div>
          {!big && <span className="nums font-semibold">{format(l.amount)}</span>}
          {big && (
            <button type="button" onClick={() => removeLine(l.key)} className="inline-flex h-9 items-center gap-1 rounded-md px-2 text-sm text-ink-3 hover:bg-sunken hover:text-danger">
              <Trash2 className="size-4" /> Remove
            </button>
          )}
        </div>

        <div className="mt-1.5 flex items-start justify-between gap-2">
          <div className="min-w-0 text-xs">
            {l.issue?.blocking ? (
              <p className="flex items-start gap-1 font-semibold text-danger" data-testid="stock-issue">
                <AlertTriangle className="mt-px size-3.5 shrink-0" /> <span>{l.issue.message}{l.issue.kind === "short" && <> <button type="button" className="underline" onClick={() => setQty(l.key, l.issue!.stock)}>Set to {l.issue.stock}</button></>}</span>
              </p>
            ) : atCap ? (
              <p className="font-semibold text-warning" data-testid="cap-note">{l.flash ? `Flash-sale limit reached (${l.flash.cap} per customer)` : l.stockNow <= (l.maxPerOrder || 99) ? `Only ${l.stockNow} in stock` : `Limit ${l.cap} per order`}</p>
            ) : l.issue ? (
              <p className="font-semibold text-warning">{l.issue.message}</p>
            ) : null}
          </div>
          {!big && (
            <button type="button" onClick={() => removeLine(l.key)} className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-3 hover:text-danger">
              <Trash2 className="size-3.5" /> Remove
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
