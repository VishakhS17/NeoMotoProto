"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown, Gift, MapPin, Package, Truck } from "lucide-react";
import { cn } from "@/lib/format";
import { METHOD_LABEL, TRACK_STAGES, money, statusLabel, type Order } from "@/lib/orders";
import { Badge } from "@/components/ui/Badge";
import { GstBreakdown } from "@/components/checkout/GstBreakdown";
import { MoneyText } from "@/components/ui/Price";

export function StatusBadge({ order }: { order: Order }) {
  const s = statusLabel(order);
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function OrderItems({ order: o }: { order: Order }) {
  return (
    <ul className="divide-y divide-line">
      {o.lines.map((l) => (
        <li key={l.key} className="flex gap-3 py-3">
          <Link href={`/products/${l.slug}`} className="relative size-16 shrink-0 rounded-md border border-line bg-surface">
            <Image src={l.image} unoptimized={l.image.endsWith(".svg")} alt="" fill sizes="64px" className="object-contain p-1" />
          </Link>
          <div className="min-w-0 flex-1 text-sm">
            <p className="eyebrow !tracking-[0.12em] !text-ink-3">{l.brandName}</p>
            <Link href={`/products/${l.slug}`} className="line-clamp-2 font-semibold hover:text-brand">{l.name}</Link>
            <p className="nums text-xs text-ink-3">{l.variantLabel ? `${l.variantLabel} · ` : ""}Qty {l.qty} · HSN {l.hsn}</p>
          </div>
          <p className="nums shrink-0 text-sm font-semibold">{money(o, l.unitInr * l.qty)}</p>
        </li>
      ))}
    </ul>
  );
}

export function OrderTotals({ order: o }: { order: Order }) {
  const [gst, setGst] = useState(false);
  const t = o.totals;
  return (
    <div>
      <dl className="nums space-y-1.5 text-sm">
        <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd>{money(o, t.subtotal)}</dd></div>
        {t.discount > 0 && <div className="flex justify-between text-success"><dt>Coupon {o.coupon?.code}</dt><dd>−{money(o, t.discount)}</dd></div>}
        <div className="flex justify-between"><dt className="text-ink-2">Shipping · {o.shipping.carrierName}</dt><dd>{t.shipping === 0 ? "Free" : money(o, t.shipping)}</dd></div>
        {t.codFee > 0 && <div className="flex justify-between"><dt className="text-ink-2">COD fee</dt><dd>{money(o, t.codFee)}</dd></div>}
        {t.giftWrap > 0 && <div className="flex justify-between"><dt className="text-ink-2">Gift wrap</dt><dd>{money(o, t.giftWrap)}</dd></div>}
        <div aria-hidden className="rule-ticks h-[5px]" />
        <div className="flex items-baseline justify-between pt-1">
          <dt className="font-semibold">Total</dt>
          <dd className="font-tech text-xl font-bold"><MoneyText value={money(o, t.total)} /></dd>
        </div>
      </dl>
      <button type="button" onClick={() => setGst((v) => !v)} aria-expanded={gst} className="nums mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-ink-2 hover:text-brand">
        {t.supply === "export" ? "Export · GST zero-rated" : `Includes GST of ₹${t.tax.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`} <ChevronDown className={cn("size-3.5", gst && "rotate-180")} />
      </button>
      {gst && <div className="mt-2 rounded-md bg-sunken p-3"><GstBreakdown totals={t} stateName={o.address.region} /></div>}
    </div>
  );
}

export function OrderFacts({ order: o }: { order: Order }) {
  const a = o.address;
  return (
    <div className="grid gap-4 text-sm sm:grid-cols-2">
      <div>
        <p className="flex items-center gap-1.5 font-semibold"><MapPin className="size-4 text-brand" /> Delivery address</p>
        <p className="mt-1 text-ink-2">
          {a.name}{a.company ? `, ${a.company}` : ""}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}{a.region ? `, ${a.region}` : ""} {a.postal}<br />{a.countryName} · {a.phone}
          {a.taxId && <><br />Tax ID: {a.taxId}</>}
        </p>
      </div>
      <div className="space-y-3">
        <div>
          <p className="flex items-center gap-1.5 font-semibold"><Truck className="size-4 text-brand" /> Shipping</p>
          <p className="mt-1 text-ink-2">{o.shipping.carrierName}{o.shipping.zoneName ? ` · ${o.shipping.zoneName}` : ""} · {o.shipping.etaMin}–{o.shipping.etaMax} business days</p>
          {o.shipping.type === "international" && <p className="mt-1 text-xs text-warning">Import duties are paid by the buyer on delivery.</p>}
        </div>
        <div>
          <p className="flex items-center gap-1.5 font-semibold"><Package className="size-4 text-brand" /> Payment</p>
          <p className="mt-1 text-ink-2">
            {METHOD_LABEL[o.payment.method]}{o.payment.detail ? ` · ${o.payment.detail}` : ""}
            {o.payment.emi && <span className="nums block text-xs text-ink-3">{money(o, o.payment.emi.monthly)}/month × {o.payment.emi.tenure}{o.payment.emi.noCost ? `, interest ${money(o, o.payment.emi.interest)} refunded as discount` : ""}</span>}
          </p>
        </div>
        {o.gift && (
          <div>
            <p className="flex items-center gap-1.5 font-semibold"><Gift className="size-4 text-brand" /> Gift</p>
            <p className="mt-1 text-ink-2">{o.gift.message ? `“${o.gift.message}”` : "No message"}{o.gift.hidePrices ? " · prices hidden on the slip" : ""}{o.gift.wrap ? " · gift wrapped" : ""}</p>
          </div>
        )}
      </div>
    </div>
  );
}

const fmtTime = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** C3 tracking timeline. */
export function TrackingTimeline({ order: o }: { order: Order }) {
  const active = ["paid", "cod_confirmed"].includes(o.status);
  const stages = TRACK_STAGES.map((s, i) => (i === 1 && o.payment.method === "cod" ? "Confirmed · COD" : i === 1 ? "Payment confirmed" : s));
  return (
    <ol className="relative" data-testid="tracking-timeline">
      {stages.map((s, i) => {
        const done = active && i <= o.fulfilment.stage;
        const current = active && i === o.fulfilment.stage;
        const t = o.fulfilment.stageTimes[i];
        return (
          <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
            {i < stages.length - 1 && <span aria-hidden className={cn("absolute left-[11px] top-6 h-[calc(100%-1.25rem)] w-0.5", done && i < o.fulfilment.stage ? "bg-success" : "bg-line")} />}
            <span className={cn("relative z-10 grid size-6 shrink-0 place-items-center rounded-full border-2", done ? "border-success bg-success text-white" : "border-line-strong bg-surface")}>
              {done && <Check className="size-3.5" />}
            </span>
            <div className="min-w-0 pt-0.5 text-sm">
              <p className={cn("font-semibold", !done && "text-ink-3", current && "text-ink")}>{s}{current && i < stages.length - 1 && <span className="ml-2"><Badge tone="info">Now</Badge></span>}</p>
              {done && t && <p className="nums text-xs text-ink-3">{fmtTime(t)}{i === 3 && o.fulfilment.awb ? ` · AWB ${o.fulfilment.awb}` : ""}</p>}
              {i === 3 && o.fulfilment.courierNote && done && <p className="text-xs text-warning">{o.fulfilment.courierNote}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function EventLog({ order: o }: { order: Order }) {
  return (
    <ol className="space-y-2 text-xs">
      {o.events.slice().reverse().map((e, i) => (
        <li key={i} className="flex gap-2">
          <span className="nums w-[6.5rem] shrink-0 text-ink-3">{fmtTime(e.at)}</span>
          <span className={cn("condensed w-14 shrink-0 font-bold uppercase", e.tone === "bad" ? "text-danger" : e.tone === "warn" ? "text-warning" : e.tone === "ok" ? "text-success" : "text-ink-3")}>{e.who}</span>
          <span className="min-w-0 text-ink-2">{e.text}</span>
        </li>
      ))}
    </ol>
  );
}
