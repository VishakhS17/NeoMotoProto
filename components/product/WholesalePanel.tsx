"use client";
import Link from "next/link";
import { useState } from "react";
import { Building2, CheckCircle2, FileText } from "lucide-react";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { cn, percentOff } from "@/lib/format";
import type { WholesaleTier } from "@/lib/types";
import { quoteStore, sendDemoMail, tradeStore } from "@/lib/demo-stores";

const GSTIN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** The trade price per unit for a quantity, or null below the MOQ. */
export function tierPrice(tiers: WholesaleTier[], qty: number): number | null {
  const t = tiers.filter((x) => qty >= x.min).sort((a, b) => b.min - a.min)[0];
  return t ? t.price : null;
}

/** A1 on the product page: MOQ and quantity-tier table, trade status, and the "Request bulk quote" flow. */
export function WholesalePanel({
  product,
  wholesale,
  retailUnitInr,
  qty,
  variantLabel,
  minOrderInr,
}: {
  product: { slug: string; name: string };
  wholesale: { moq: number; tiers: WholesaleTier[] } | null;
  retailUnitInr: number;
  qty: number;
  variantLabel?: string;
  minOrderInr: number;
}) {
  const { format } = useCurrency();
  const trade = tradeStore.useValue();
  const [quote, setQuote] = useState(false);
  const approved = trade?.status === "approved";

  if (!wholesale)
    return (
      <section className="rounded-lg border border-dashed border-line-strong bg-surface p-4 text-sm" data-testid="wholesale-none">
        <h2 className="flex items-center gap-2 font-sans text-[0.9375rem] font-semibold"><Building2 className="size-[18px] text-ink-3" /> Buying for a workshop?</h2>
        <p className="mt-1 text-ink-2">This part isn&apos;t on trade tier pricing. Need 5 or more? Ask for a bulk quote and we&apos;ll reply within one business day.</p>
        <button type="button" onClick={() => setQuote(true)} className="mt-2 font-semibold text-brand hover:underline">Request bulk quote</button>
        {quote && <QuoteModal open onClose={() => setQuote(false)} product={product} variantLabel={variantLabel} minQty={5} trade={trade} />}
      </section>
    );

  const current = tierPrice(wholesale.tiers, qty);
  return (
    <section className="rounded-lg border border-line bg-surface" aria-labelledby="ws-h" data-testid="wholesale-tiers">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <h2 id="ws-h" className="flex items-center gap-2 font-sans text-[0.9375rem] font-semibold">
          <Building2 className="size-[18px] text-brand" /> Trade pricing
        </h2>
        {approved ? <Badge tone="success">Trade account active</Badge> : <Badge tone="neutral">MOQ {wholesale.moq}</Badge>}
      </div>
      <div className="p-4 text-sm">
        <table className="nums w-full">
          <caption className="sr-only">Trade price per unit by quantity</caption>
          <thead>
            <tr className="text-left text-xs text-ink-3">
              <th className="pb-2 font-semibold">Quantity</th>
              <th className="pb-2 text-right font-semibold">Per unit</th>
              <th className="pb-2 text-right font-semibold">You save</th>
            </tr>
          </thead>
          <tbody>
            {wholesale.tiers.map((t, i) => {
              const next = wholesale.tiers[i + 1];
              const on = current === t.price;
              return (
                <tr key={t.min} className={cn("border-t border-line", on && "bg-brand-tint/60")}>
                  <td className="py-2 pl-1">{next ? `${t.min}–${next.min - 1}` : `${t.min}+`} units</td>
                  <td className="py-2 text-right font-semibold text-ink">{format(t.price)}</td>
                  <td className="py-2 pr-1 text-right text-success">{percentOff(retailUnitInr, t.price)}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="mt-3 rounded-md bg-sunken px-3 py-2.5 text-ink-2">
          {approved ? (
            current ? (
              <p className="nums"><span className="font-semibold text-ink">{format(current)}/unit</span> applies to your {qty} units in the cart.</p>
            ) : (
              <p className="nums">Add {wholesale.moq - qty} more to reach the {wholesale.moq}-unit minimum and unlock trade prices in your cart.</p>
            )
          ) : trade?.status === "pending" ? (
            <p>Your trade application is under review. Tier prices apply once it is approved.</p>
          ) : (
            <p>
              Tier prices apply in the cart for approved trade accounts (GST invoice with your GSTIN, trade orders from {format(minOrderInr)}).{" "}
              <Link href="/wholesale#apply" className="font-semibold text-brand hover:underline">Apply for a trade account</Link>
            </p>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button variant="secondary" size="sm" onClick={() => setQuote(true)}><FileText className="size-4" /> Request bulk quote</Button>
          {!trade && (
            <button
              type="button"
              className="text-xs font-semibold text-info hover:underline"
              onClick={() => tradeStore.set({ status: "approved", businessName: "Demo Garage Pvt Ltd", gstin: "29ABCDE1234F1Z5", email: "trade@example.com" })}
            >
              Demo: preview as an approved trade account
            </button>
          )}
          {trade && (
            <button type="button" className="text-xs font-semibold text-info hover:underline" onClick={() => tradeStore.set(null)}>
              Demo: preview as a retail shopper
            </button>
          )}
        </div>
      </div>
      {quote && <QuoteModal open onClose={() => setQuote(false)} product={product} variantLabel={variantLabel} minQty={wholesale.moq} trade={trade} />}
    </section>
  );
}

function QuoteModal({
  open,
  onClose,
  product,
  variantLabel,
  minQty,
  trade,
}: {
  open: boolean;
  onClose: () => void;
  product: { slug: string; name: string };
  variantLabel?: string;
  minQty: number;
  trade: ReturnType<typeof tradeStore.read>;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({ qty: String(Math.max(minQty, 10)), businessName: trade?.businessName ?? "", gstin: trade?.gstin ?? "", email: trade?.email ?? "", pin: "", notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    const qty = parseInt(form.qty, 10);
    if (!Number.isFinite(qty) || qty < minQty) err.qty = `Minimum ${minQty} units for a bulk quote.`;
    if (!form.businessName.trim()) err.businessName = "Enter your business or workshop name.";
    if (form.gstin && !GSTIN.test(form.gstin.trim().toUpperCase())) err.gstin = "GSTIN looks wrong. It has 15 characters, like 29ABCDE1234F1Z5.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) err.email = "Enter a valid email address.";
    if (!/^[1-9][0-9]{5}$/.test(form.pin.trim())) err.pin = "Enter a 6-digit delivery PIN code.";
    setErrors(err);
    if (Object.keys(err).length) return;
    const id = `Q-${String(Date.now()).slice(-6)}`;
    quoteStore.set((prev) => [
      { id, productSlug: product.slug, productName: product.name, variantLabel, qty, businessName: form.businessName.trim(), gstin: form.gstin.trim().toUpperCase(), email: form.email.trim(), pin: form.pin.trim(), notes: form.notes.trim(), createdAt: new Date().toISOString(), status: "received" },
      ...prev,
    ]);
    sendDemoMail({
      type: "quote",
      to: form.email.trim(),
      subject: `We've received your bulk quote request ${id}`,
      body: `${qty} × ${product.name}${variantLabel ? ` (${variantLabel})` : ""} for ${form.businessName.trim()}${form.gstin ? `, GSTIN ${form.gstin.trim().toUpperCase()}` : ""}, delivering to ${form.pin}. Our trade desk will reply within one business day.`,
    });
    setDone(id);
    toast({ tone: "success", title: "Quote request sent", body: `Reference ${id}. A demo email is in the outbox.` });
  };

  const field = "mt-1 h-11 w-full rounded-md border border-line-strong bg-surface px-3 text-[0.9375rem] text-ink aria-[invalid=true]:border-danger";
  const Err = (k: string) => (errors[k] ? <span id={`q-${k}-err`} className="mt-1 block text-xs font-semibold text-danger">{errors[k]}</span> : null);

  return (
    <Modal open={open} onClose={onClose} title={<span className="flex items-center gap-2">Request bulk quote <Badge tone="demo">Demo</Badge></span>} size="md">
      {done ? (
        <div className="py-4 text-center">
          <CheckCircle2 className="mx-auto size-12 text-success" />
          <p className="mt-3 font-display text-xl font-bold">Request {done} received</p>
          <p className="mt-1 text-sm text-ink-2">Our trade desk replies within one business day with pricing, stock and a GST quote.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/demo/outbox" className="text-sm font-semibold text-brand hover:underline">View the demo email</Link>
            <button type="button" onClick={onClose} className="text-sm font-semibold text-ink-2 hover:text-ink">Close</button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-3 text-sm">
          <p className="rounded-md bg-sunken px-3 py-2 text-ink-2">
            <span className="font-semibold text-ink">{product.name}</span>{variantLabel ? ` · ${variantLabel}` : ""}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <label className="block font-semibold">Quantity
              <input inputMode="numeric" value={form.qty} onChange={set("qty")} aria-invalid={!!errors.qty} aria-describedby="q-qty-err" className={cn(field, "nums")} />
              {Err("qty")}
            </label>
            <label className="block font-semibold">Delivery PIN
              <input inputMode="numeric" value={form.pin} onChange={set("pin")} aria-invalid={!!errors.pin} aria-describedby="q-pin-err" className={cn(field, "nums")} />
              {Err("pin")}
            </label>
          </div>
          <label className="block font-semibold">Business name
            <input value={form.businessName} onChange={set("businessName")} autoComplete="organization" aria-invalid={!!errors.businessName} aria-describedby="q-businessName-err" className={field} />
            {Err("businessName")}
          </label>
          <label className="block font-semibold">GSTIN <span className="font-normal text-ink-3">(optional, for a B2B invoice)</span>
            <input value={form.gstin} onChange={set("gstin")} placeholder="29ABCDE1234F1Z5" aria-invalid={!!errors.gstin} aria-describedby="q-gstin-err" className={cn(field, "uppercase")} />
            {Err("gstin")}
          </label>
          <label className="block font-semibold">Email
            <input type="email" value={form.email} onChange={set("email")} autoComplete="email" aria-invalid={!!errors.email} aria-describedby="q-email-err" className={field} />
            {Err("email")}
          </label>
          <label className="block font-semibold">Notes <span className="font-normal text-ink-3">(optional)</span>
            <textarea value={form.notes} onChange={set("notes")} rows={2} placeholder="Mixed variants, delivery date, fitment help…" className="mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-[0.9375rem]" />
          </label>
          <Button type="submit" className="w-full">Send quote request</Button>
          <p className="text-xs text-ink-3">Nothing is sent anywhere: the request is saved in this browser and a demo email appears in the outbox.</p>
        </form>
      )}
    </Modal>
  );
}
