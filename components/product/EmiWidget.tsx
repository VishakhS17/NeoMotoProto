"use client";
import { useState } from "react";
import { BadgePercent, CreditCard, Info } from "lucide-react";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { cn, emiPerMonth } from "@/lib/format";

export type EmiSettings = {
  minInr: number;
  annualRatePercent: number;
  tenures: number[];
  noCostOffer: { label: string; tenures: number[]; collections: string[]; minInr: number };
  payLater: { id: string; name: string; maxInr: number }[];
  banks: { id: string; name: string; annualRatePercent: number }[];
  note: string;
};

/** A3: "from ₹x/month", a no-cost offer where eligible, the bank plan table and the below-minimum state. */
export function EmiWidget({ amountInr, collection, emi }: { amountInr: number; collection: string; emi: EmiSettings }) {
  const { format, currency } = useCurrency();
  const [open, setOpen] = useState(false);
  const [bank, setBank] = useState(emi.banks[0]?.id ?? "");
  const eligible = amountInr >= emi.minInr;
  const noCost = eligible && emi.noCostOffer.collections.includes(collection) && amountInr >= emi.noCostOffer.minInr;
  const longest = Math.max(...emi.tenures);
  const from = Math.ceil(emiPerMonth(amountInr, longest, emi.annualRatePercent));
  const payLater = emi.payLater.filter((p) => amountInr <= p.maxInr);
  const b = emi.banks.find((x) => x.id === bank) ?? emi.banks[0];

  if (currency.code !== "INR")
    return (
      <div className="flex gap-3 rounded-lg border border-line bg-surface p-4 text-sm text-ink-2">
        <CreditCard className="mt-0.5 size-5 shrink-0 text-ink-3" />
        <p>EMI and Pay Later are available on Indian cards only. Switch to India · INR in the header to see plans.</p>
      </div>
    );

  if (!eligible)
    return (
      <div className="flex gap-3 rounded-lg border border-line bg-surface p-4 text-sm" data-testid="emi-unavailable">
        <Info className="mt-0.5 size-5 shrink-0 text-info" />
        <div>
          <p className="font-semibold text-ink">EMI not available below {format(emi.minInr)}</p>
          <p className="mt-0.5 text-ink-2">
            Add {format(emi.minInr - amountInr)} more to unlock card EMI.
            {payLater.length > 0 && <> Or split it with {payLater.map((p) => p.name.replace(/ \(.*\)/, "")).join(" or ")} at checkout.</>}
          </p>
        </div>
      </div>
    );

  return (
    <div className="rounded-lg border border-line bg-surface p-4" data-testid="emi-available">
      <div className="flex items-start gap-3">
        <CreditCard className="mt-0.5 size-5 shrink-0 text-brand" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="nums text-ink">
            EMI from <span className="font-semibold">{format(from)}/month</span> <span className="text-ink-3">· {longest} months</span>
          </p>
          {noCost && (
            <p className="nums mt-1 flex flex-wrap items-center gap-1.5 text-ink">
              <Badge tone="success"><BadgePercent className="size-3" />No-cost EMI</Badge>
              <span>{format(Math.ceil(amountInr / Math.max(...emi.noCostOffer.tenures)))}/month × {Math.max(...emi.noCostOffer.tenures)}, no interest</span>
            </p>
          )}
          {payLater.length > 0 && <p className="mt-1 text-ink-3">Pay Later also available at checkout.</p>}
          <button type="button" onClick={() => setOpen(true)} className="mt-2 font-semibold text-brand hover:underline">View EMI plans</button>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={<span className="flex items-center gap-2">EMI plans <Badge tone="demo">Demo</Badge></span>} size="md">
        <p className="nums text-sm text-ink-2">On {format(amountInr)}. Choose your card to see the plans.</p>
        <label className="mt-3 block text-sm font-semibold text-ink">
          Card
          <select value={bank} onChange={(e) => setBank(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-line-strong bg-surface px-3 font-normal">
            {emi.banks.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </label>
        <table className="nums mt-4 w-full text-sm">
          <thead>
            <tr className="bg-sunken text-left text-xs text-ink-3">
              <th className="px-3 py-2 font-semibold">Tenure</th>
              <th className="px-3 py-2 text-right font-semibold">Per month</th>
              <th className="px-3 py-2 text-right font-semibold">Interest</th>
              <th className="px-3 py-2 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody>
            {emi.tenures.map((t) => {
              const free = noCost && emi.noCostOffer.tenures.includes(t);
              const m = free ? amountInr / t : emiPerMonth(amountInr, t, b.annualRatePercent);
              const total = m * t;
              return (
                <tr key={t} className={cn("border-b border-line", free && "bg-success-tint/50")}>
                  <td className="px-3 py-2.5">
                    {t} months {free && <Badge tone="success" className="ml-1">No-cost</Badge>}
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold text-ink">{format(Math.ceil(m))}</td>
                  <td className="px-3 py-2.5 text-right text-ink-2">{free ? format(0) : format(Math.round(total - amountInr))}</td>
                  <td className="px-3 py-2.5 text-right text-ink-2">{format(Math.round(total))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-ink-3">
          {b.annualRatePercent}% p.a. on {b.name}. {noCost ? `${emi.noCostOffer.label}: the interest is given back as an instant discount. ` : ""}
          {emi.note}
        </p>
        {payLater.length > 0 && (
          <div className="mt-4 rounded-md border border-line p-3 text-sm">
            <p className="font-semibold">Pay Later</p>
            <ul className="mt-1 space-y-0.5 text-ink-2">
              {emi.payLater.map((p) => (
                <li key={p.id} className="nums flex justify-between gap-3">
                  <span>{p.name}</span>
                  <span className={amountInr <= p.maxInr ? "text-success" : "text-ink-3"}>{amountInr <= p.maxInr ? "Available" : `Up to ${format(p.maxInr)}`}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </div>
  );
}
