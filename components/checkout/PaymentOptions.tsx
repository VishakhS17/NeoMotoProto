"use client";
import { BadgePercent, Banknote, Building2, CalendarClock, CreditCard, Globe2, Info, Smartphone, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/format";
import type { PaymentMethod } from "@/lib/orders";
import type { EmiPlan } from "@/lib/pricing";
import type { EmiSettings } from "@/components/product/EmiWidget";

type Opt = { id: PaymentMethod; title: string; sub: string; icon: React.ComponentType<{ className?: string }>; disabled?: string | null; badge?: React.ReactNode };

/** C2 payment step: online (UPI, card, netbanking), EMI with a no-cost offer, Pay Later, COD with its rules, or the international gateway. */
export function PaymentOptions({
  intl,
  method,
  setMethod,
  fmt,
  total,
  codReason,
  codFeeInr,
  codRules,
  onChangeCourier,
  emi,
  payLater,
  currencyCode,
}: {
  intl: boolean;
  method: PaymentMethod;
  setMethod: (m: PaymentMethod) => void;
  fmt: (n: number) => string;
  total: number;
  codReason: string | null;
  codFeeInr: number;
  codRules: { minInr: number; maxInr: number; blocked: string };
  onChangeCourier: () => void;
  emi: { settings: EmiSettings; bankId: string; setBankId: (id: string) => void; plans: { eligible: boolean; noCostEligible: boolean; plans: EmiPlan[] }; tenure: number; setTenure: (t: number) => void };
  payLater: { id: string; setId: (id: string) => void };
  currencyCode: string;
}) {
  const s = emi.settings;
  const plAvailable = s.payLater.filter((p) => total <= p.maxInr);
  const opts: Opt[] = intl
    ? [
        { id: "intl_card", title: "International card", sub: `Visa, Mastercard or Amex. Charged in ${currencyCode}.`, icon: Globe2 },
        { id: "upi", title: "UPI, netbanking, EMI and Pay Later", sub: "", icon: Smartphone, disabled: "Available on Indian orders only." },
        { id: "cod", title: "Cash on delivery", sub: "", icon: Banknote, disabled: codReason },
      ]
    : [
        { id: "upi", title: "UPI", sub: "Any UPI app. Approve the request on your phone.", icon: Smartphone, badge: <Badge tone="success">Popular</Badge> },
        { id: "card", title: "Credit or debit card", sub: "Visa, Mastercard, RuPay, Amex.", icon: CreditCard },
        { id: "netbanking", title: "Netbanking", sub: "All major Indian banks.", icon: Building2 },
        {
          id: "emi",
          title: "Card EMI",
          sub: emi.plans.eligible ? `From ${fmt(Math.min(...emi.plans.plans.map((p) => p.monthly)))}/month` : "",
          icon: CalendarClock,
          disabled: emi.plans.eligible ? null : `EMI not available below ${fmt(s.minInr)}. Add ${fmt(s.minInr - total)} more, or use Pay Later.`,
          badge: emi.plans.noCostEligible ? <Badge tone="success"><BadgePercent className="size-3" />No-cost</Badge> : undefined,
        },
        {
          id: "paylater",
          title: "Pay Later",
          sub: plAvailable.length ? plAvailable.map((p) => p.name.replace(/ \(.*\)/, "")).join(" or ") : "",
          icon: Wallet,
          disabled: plAvailable.length ? null : `Pay Later covers orders up to ${fmt(Math.max(...s.payLater.map((p) => p.maxInr)))}.`,
        },
        {
          id: "cod",
          title: "Cash on delivery",
          sub: `Pay in cash or UPI on delivery. Fee ${fmt(codFeeInr)}.`,
          icon: Banknote,
          disabled: codReason,
        },
      ];

  return (
    <div role="radiogroup" aria-label="Payment method" className="space-y-2">
      {opts.map((o) => {
        const on = method === o.id && !o.disabled;
        const I = o.icon;
        return (
          <div key={o.id} className={cn("rounded-md border transition-colors", on ? "border-brand bg-brand-tint/40" : "border-line", o.disabled && "bg-sunken/60")}>
            <button
              type="button"
              role="radio"
              aria-checked={on}
              aria-disabled={!!o.disabled}
              onClick={() => !o.disabled && setMethod(o.id)}
              data-testid={`pay-${o.id}`}
              className={cn("flex w-full items-start gap-3 p-3.5 text-left", o.disabled && "cursor-not-allowed")}
            >
              <span aria-hidden className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border-2", on ? "border-brand" : "border-line-strong")}>
                {on && <span className="size-2 rounded-full bg-brand" />}
              </span>
              <I className={cn("mt-0.5 size-5 shrink-0", o.disabled ? "text-ink-3" : "text-brand")} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className={cn("font-semibold", o.disabled && "text-ink-3")}>{o.title}</span>
                  {o.badge}
                </span>
                {o.disabled ? (
                  <span className="mt-0.5 block text-xs text-ink-2" data-testid={`reason-${o.id}`}><b className="text-ink">Unavailable:</b> {o.disabled}</span>
                ) : (
                  o.sub && <span className="nums mt-0.5 block text-xs text-ink-3">{o.sub}</span>
                )}
              </span>
            </button>
            {o.id === "cod" && o.disabled && /courier/i.test(o.disabled) && (
              <div className="px-3.5 pb-3 pl-[3.75rem]"><button type="button" onClick={onChangeCourier} className="text-xs font-semibold text-brand hover:underline">Change courier</button></div>
            )}
            {on && o.id === "emi" && (
              <div className="border-t border-line px-3.5 pb-4 pt-3 text-sm" data-testid="emi-plans">
                <label className="block font-semibold">
                  Card
                  <select value={emi.bankId} onChange={(e) => emi.setBankId(e.target.value)} className="mt-1 h-10 w-full rounded-md border border-line-strong bg-surface px-3 font-normal">
                    {s.banks.map((b) => <option key={b.id} value={b.id}>{b.name} · {b.annualRatePercent}% p.a.</option>)}
                  </select>
                </label>
                <div role="radiogroup" aria-label="EMI tenure" className="mt-3 grid gap-2 sm:grid-cols-2">
                  {emi.plans.plans.map((p) => (
                    <button
                      key={p.tenure}
                      type="button"
                      role="radio"
                      aria-checked={emi.tenure === p.tenure}
                      onClick={() => emi.setTenure(p.tenure)}
                      className={cn("nums rounded-md border p-2.5 text-left", emi.tenure === p.tenure ? "border-brand bg-surface ring-1 ring-brand" : "border-line bg-surface hover:border-line-strong")}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{fmt(p.monthly)}<span className="font-normal text-ink-3">/mo</span></span>
                        {p.noCost && <Badge tone="success">No-cost</Badge>}
                      </span>
                      <span className="block text-xs text-ink-3">{p.tenure} months · {p.noCost ? `interest ${fmt(p.interest)} given back` : `interest ${fmt(p.interest)}`}</span>
                    </button>
                  ))}
                </div>
                {emi.plans.noCostEligible ? (
                  <p className="mt-2 text-xs text-success">{s.noCostOffer.label}: the bank&apos;s interest comes back as an instant discount, so you pay only {fmt(total)}.</p>
                ) : (
                  <p className="mt-2 flex items-start gap-1 text-xs text-ink-3"><Info className="mt-px size-3.5 shrink-0" />No-cost EMI applies to suspension orders over {fmt(s.noCostOffer.minInr)}. {s.note}</p>
                )}
              </div>
            )}
            {on && o.id === "paylater" && (
              <div className="space-y-1.5 border-t border-line px-3.5 pb-4 pt-3 text-sm">
                {s.payLater.map((p) => {
                  const ok = total <= p.maxInr;
                  return (
                    <label key={p.id} className={cn("flex items-center justify-between gap-2 rounded-md border bg-surface p-2.5", !ok && "opacity-60", payLater.id === p.id && ok ? "border-brand" : "border-line")}>
                      <span className="flex items-center gap-2">
                        <input type="radio" name="paylater" disabled={!ok} checked={payLater.id === p.id} onChange={() => payLater.setId(p.id)} className="accent-[var(--color-brand)]" />
                        {p.name}
                      </span>
                      <span className="nums text-xs text-ink-3">{ok ? "Available" : `Up to ${fmt(p.maxInr)}`}</span>
                    </label>
                  );
                })}
              </div>
            )}
            {on && o.id === "cod" && (
              <p className="border-t border-line px-3.5 pb-3.5 pt-3 text-xs text-ink-2">
                COD rules: orders from {fmt(codRules.minInr)} to {fmt(codRules.maxInr)}, not on {codRules.blocked}, and not in a few remote PIN areas. We may call to confirm before dispatch.
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
