"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { computeTotals } from "@/lib/pricing";
import { quoteCarriers } from "@/lib/shipping";
import { STATES } from "@/lib/india";
import { mailOrderConfirmation, nextOrderNumber, saveOrder, type Order } from "@/lib/orders";
import { cn } from "@/lib/format";
import { AdminHeader, Card, DemoNote, field, inr } from "./ui";
import { MoneyText } from "@/components/ui/Price";

type Customer = { id: string; name: string; email: string; city: string; segment: string };
type Line = { slug: string; qty: number; override: string; reason: string };
type Pay = "link" | "offline" | "cod";

const STEPS = ["Customer", "Items and prices", "Delivery and payment", "Review"];
const PAY_LABEL: Record<Pay, string> = { link: "Send payment link (mock)", offline: "Paid offline (bank transfer or cash at workshop)", cod: "Cash on delivery" };

/** M1 manual order wizard: phone or workshop orders, with a per-line price override that needs a reason. */
export function ManualOrder({ customers }: { customers: Customer[] }) {
  const config = useCommerce();
  const router = useRouter();
  const { toast } = useToast();
  const products = Object.values(config.products).filter((p) => !p.isPlaceholder || p.stock > 0);
  const [step, setStep] = useState(0);
  const [cust, setCust] = useState({ name: "", email: "", phone: "", line1: "", city: "Bengaluru", region: "Karnataka", postal: "560038", gstin: "" });
  const [lines, setLines] = useState<Line[]>([{ slug: products[0].slug, qty: 1, override: "", reason: "" }]);
  const [carrierId, setCarrierId] = useState(config.carriers[0].id);
  const [pay, setPay] = useState<Pay>("link");
  const [waiveShipping, setWaiveShipping] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const priced = lines.map((l) => {
    const m = config.products[l.slug];
    const list = m.salePrice && m.salePrice < m.price ? m.salePrice : m.price;
    const ov = parseInt(l.override.replace(/\D/g, ""), 10);
    const unit = Number.isFinite(ov) && ov > 0 ? ov : list;
    return { ...l, m, list, unit, overridden: unit !== list };
  });
  const value = priced.reduce((n, l) => n + l.unit * l.qty, 0);
  const weight = priced.reduce((n, l) => n + l.m.weightGrams * l.qty, 0);
  const quotes = quoteCarriers(config.carriers, { weightGrams: weight, valueInr: value, payment: "prepaid", metro: true }, config.shipping);
  const quote = quotes.find((q) => q.carrier.id === carrierId) ?? quotes[0];
  const shipping = waiveShipping ? 0 : quote.chargeInr;
  const codFee = pay === "cod" ? quote.codFeeInr : 0;
  const supply = cust.region === "Karnataka" ? "intra" : "inter";
  const totals = computeTotals({ lines: priced.map((l, i) => ({ key: `${l.slug}-${i}`, name: l.m.name, qty: l.qty, amount: l.unit * l.qty, hsn: l.m.hsn, gstRate: l.m.gstRate })), shipping, codFee, supply });

  const next = () => {
    setErr(null);
    if (step === 0) {
      if (!cust.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cust.email.trim())) return setErr("Add the customer's name and a valid email.");
      if (!/^[1-9]\d{5}$/.test(cust.postal) || !cust.line1.trim()) return setErr("Add an address line and a 6-digit PIN.");
    }
    if (step === 1) {
      if (priced.some((l) => l.overridden && !l.reason.trim())) return setErr("Every price override needs a reason (it is logged on the order).");
      if (priced.some((l) => l.qty < 1 || l.qty > l.m.stock)) return setErr("Quantities must be between 1 and the stock on hand.");
    }
    if (step === 2 && pay === "cod" && !quote.codAvailable) return setErr(`${quote.carrier.name} doesn't collect cash. Choose another courier.`);
    setStep((s) => s + 1);
  };

  const create = () => {
    const now = new Date();
    const id = `ord_${now.getTime().toString(36)}m`;
    const state: Order["status"] = pay === "link" ? "awaiting_payment" : pay === "cod" ? "cod_confirmed" : "paid";
    const overrides = priced.filter((l) => l.overridden);
    const order: Order = {
      id,
      number: nextOrderNumber(),
      createdAt: now.toISOString(),
      email: cust.email.trim().toLowerCase(),
      phone: `+91 ${cust.phone}`,
      guest: true,
      lines: priced.map((l, i) => ({ key: `${l.slug}-${i}`, slug: l.slug, name: l.m.name, brandName: l.m.brandName, image: l.m.image, qty: l.qty, unitInr: l.unit, mrpInr: l.m.price, hsn: l.m.hsn, gstRate: l.m.gstRate, collection: l.m.collection, weightGrams: l.m.weightGrams })),
      address: { name: cust.name.trim(), line1: cust.line1.trim(), city: cust.city.trim(), region: cust.region, postal: cust.postal, country: "IN", countryName: "India", phone: `+91 ${cust.phone}`, taxId: cust.gstin.trim() || undefined },
      gift: null,
      shipping: { type: "domestic", carrierId: quote.carrier.id, carrierName: quote.carrier.name, etaMin: quote.etaMin, etaMax: quote.etaMax, chargeInr: shipping },
      payment: { method: pay === "cod" ? "cod" : pay === "offline" ? "netbanking" : "upi", detail: pay === "offline" ? "Paid offline" : pay === "link" ? "Payment link" : undefined, status: state === "paid" ? "paid" : pay === "cod" ? "cod" : "unpaid", attempts: [], paidAt: state === "paid" ? now.toISOString() : undefined, paidAmountInr: state === "paid" ? totals.total : undefined },
      coupon: null,
      totals,
      currency: { code: "INR", ratePerInr: 1, symbol: "₹", locale: "en-IN", decimals: 0 },
      status: state,
      holdUntil: state === "awaiting_payment" ? new Date(now.getTime() + 24 * 3600000).toISOString() : undefined,
      events: [
        { at: now.toISOString(), who: "admin", text: `Manual order created by staff · ${PAY_LABEL[pay]}.` },
        ...overrides.map((l) => ({ at: now.toISOString(), who: "admin" as const, text: `Price override on ${l.m.name}: ${inr(l.list)} → ${inr(l.unit)} (“${l.reason.trim()}”).`, tone: "warn" as const })),
        ...(waiveShipping ? [{ at: now.toISOString(), who: "admin" as const, text: "Shipping charge waived by staff." }] : []),
      ],
      fulfilment: { stage: state === "awaiting_payment" ? 0 : 1, stageTimes: state === "awaiting_payment" ? [now.toISOString()] : [now.toISOString(), now.toISOString()] },
    };
    saveOrder(order);
    if (state !== "awaiting_payment") mailOrderConfirmation(order);
    toast({ tone: "success", title: `Order ${order.number} created`, body: pay === "link" ? "A payment link would be sent by email (mock)." : "Confirmation email is in the demo outbox." });
    router.push(`/admin/orders/${id}`);
  };

  const pick = (c: Customer) => setCust((x) => ({ ...x, name: c.name, email: c.email, city: c.city, line1: x.line1 || "Demo address line", phone: x.phone || "9000000003" }));

  return (
    <div>
      <AdminHeader eyebrow="Sales" title="Manual order" description="For phone, WhatsApp and walk-in workshop orders. Price overrides need a reason and are written to the order's activity log." />
      <ol className="mb-5 flex flex-wrap gap-2" aria-label="Steps">
        {STEPS.map((s, i) => (
          <li key={s} className={cn("flex items-center gap-2 rounded-full border px-3 py-1 text-sm", i === step ? "border-ink bg-ink text-white" : i < step ? "border-success/40 bg-success-tint text-success" : "border-line text-ink-3")} aria-current={i === step ? "step" : undefined}>
            {i < step ? <Check className="size-3.5" /> : <span className="nums text-xs">{i + 1}</span>} {s}
          </li>
        ))}
      </ol>
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_340px]">
        <Card>
          {step === 0 && (
            <div className="space-y-4" data-testid="mo-customer">
              <div>
                <p className="text-xs font-semibold text-ink-3">Existing customers</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {customers.slice(0, 6).map((c) => (
                    <button key={c.id} type="button" onClick={() => pick(c)} className="rounded-full border border-line px-3 py-1 text-sm hover:border-brand hover:text-brand">{c.name}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {([["name", "Name"], ["email", "Email"], ["phone", "Mobile"], ["gstin", "GSTIN (optional)"], ["line1", "Address"], ["city", "City"], ["postal", "PIN code"]] as const).map(([k, label]) => (
                  <label key={k} className="block text-xs font-semibold text-ink-3">{label}
                    <input value={cust[k]} onChange={(e) => setCust((x) => ({ ...x, [k]: k === "gstin" ? e.target.value.toUpperCase() : e.target.value }))} className={cn(field, "mt-1", k === "postal" || k === "phone" ? "nums" : "")} />
                  </label>
                ))}
                <label className="block text-xs font-semibold text-ink-3">State
                  <select value={cust.region} onChange={(e) => setCust((x) => ({ ...x, region: e.target.value }))} className={cn(field, "mt-1")}>
                    {STATES.map((s) => <option key={s.code}>{s.name}</option>)}
                  </select>
                </label>
              </div>
            </div>
          )}
          {step === 1 && (
            <div data-testid="mo-items">
              <ul className="space-y-3">
                {priced.map((l, i) => (
                  <li key={i} className="grid grid-cols-[1fr_80px_130px_auto] items-end gap-3 rounded-md border border-line p-3">
                    <label className="block text-xs font-semibold text-ink-3">Part
                      <select value={l.slug} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, slug: e.target.value, override: "", reason: "" } : x)))} className={cn(field, "mt-1")}>
                        {products.map((p) => <option key={p.slug} value={p.slug}>{p.name} · {inr(p.salePrice ?? p.price)} · {p.stock} in stock</option>)}
                      </select>
                    </label>
                    <label className="block text-xs font-semibold text-ink-3">Qty
                      <input type="number" min={1} max={l.m.stock} value={l.qty} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, qty: Math.max(1, parseInt(e.target.value, 10) || 1) } : x)))} className={cn(field, "nums mt-1")} />
                    </label>
                    <label className="block text-xs font-semibold text-ink-3">Unit price (₹)
                      <input inputMode="numeric" value={l.override} placeholder={String(l.list)} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, override: e.target.value } : x)))} className={cn(field, "nums mt-1", l.overridden && "border-warning bg-warning-tint/40")} data-testid="mo-override" />
                    </label>
                    <button type="button" aria-label="Remove line" disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="grid size-9 place-items-center rounded-md text-ink-3 hover:bg-sunken hover:text-danger disabled:opacity-30"><Trash2 className="size-4" /></button>
                    {l.overridden && (
                      <label className="col-span-4 block text-xs font-semibold text-warning">Override reason (required) · list {inr(l.list)} → {inr(l.unit)}
                        <input value={l.reason} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, reason: e.target.value } : x)))} placeholder="e.g. Matched the workshop's quote Q-118204" className={cn(field, "mt-1")} />
                      </label>
                    )}
                  </li>
                ))}
              </ul>
              <Button size="sm" variant="ghost" className="mt-3" onClick={() => setLines((ls) => [...ls, { slug: products[1].slug, qty: 1, override: "", reason: "" }])}><Plus className="size-4" /> Add a part</Button>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-5" data-testid="mo-delivery">
              <fieldset>
                <legend className="text-sm font-semibold">Courier</legend>
                <div className="mt-2 grid gap-2 md:grid-cols-3">
                  {quotes.map((q) => (
                    <label key={q.carrier.id} className={cn("cursor-pointer rounded-md border p-3 text-sm", q.carrier.id === quote.carrier.id ? "border-brand bg-brand-tint/40" : "border-line")}>
                      <input type="radio" name="mo-courier" className="sr-only" checked={q.carrier.id === quote.carrier.id} onChange={() => setCarrierId(q.carrier.id)} />
                      <span className="block font-semibold">{q.carrier.name}</span>
                      <span className="nums block text-ink-2">{inr(q.chargeInr)} · {q.etaMin}–{q.etaMax} days</span>
                      {!q.codAvailable && <span className="text-xs text-ink-3">No COD</span>}
                    </label>
                  ))}
                </div>
                <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={waiveShipping} onChange={(e) => setWaiveShipping(e.target.checked)} className="accent-[var(--color-brand)]" /> Waive the shipping charge</label>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-semibold">Payment</legend>
                <div className="mt-2 space-y-2">
                  {(Object.keys(PAY_LABEL) as Pay[]).map((p) => (
                    <label key={p} className="flex items-center gap-2 text-sm"><input type="radio" name="mo-pay" checked={pay === p} onChange={() => setPay(p)} className="accent-[var(--color-brand)]" /> {PAY_LABEL[p]}</label>
                  ))}
                </div>
              </fieldset>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-3 text-sm" data-testid="mo-review">
              <p><b>{cust.name}</b> · {cust.email} · {cust.line1}, {cust.city}, {cust.region} {cust.postal}{cust.gstin ? ` · GSTIN ${cust.gstin}` : ""}</p>
              <ul className="divide-y divide-line rounded-md border border-line">
                {priced.map((l, i) => (
                  <li key={i} className="nums flex justify-between gap-3 px-3 py-2">
                    <span>{l.qty} × {l.m.name}{l.overridden && <span className="ml-2 rounded bg-warning-tint px-1.5 text-xs font-semibold text-warning">Override</span>}</span>
                    <span className="font-semibold">{inr(l.unit * l.qty)}</span>
                  </li>
                ))}
              </ul>
              <p>{quote.carrier.name}{waiveShipping ? " · shipping waived" : ""} · {PAY_LABEL[pay]}</p>
              <DemoNote>Creating the order saves it to this browser&apos;s demo orders. The customer view and invoice work like any other order.</DemoNote>
            </div>
          )}
          {err && <p className="mt-4 text-sm font-semibold text-danger" role="alert">{err}</p>}
          <div className="mt-5 flex justify-between border-t border-line pt-4">
            {step > 0 ? <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>Back</Button> : <Link href="/admin/orders" className="inline-flex h-11 items-center px-3 text-sm font-semibold text-ink-2">Cancel</Link>}
            {step < 3 ? <Button onClick={next} data-testid="mo-next">Continue</Button> : <Button onClick={create} data-testid="mo-create">Create order</Button>}
          </div>
        </Card>
        <Card title="Order total">
          <dl className="nums grid grid-cols-[1fr_auto] gap-y-1.5 text-sm">
            <dt className="text-ink-2">Items</dt><dd className="text-right">{inr(totals.subtotal)}</dd>
            <dt className="text-ink-2">Shipping</dt><dd className="text-right">{shipping ? inr(shipping) : "Free"}</dd>
            {codFee > 0 && <><dt className="text-ink-2">COD fee</dt><dd className="text-right">{inr(codFee)}</dd></>}
            <dt className="text-ink-2">{supply === "intra" ? "CGST + SGST" : "IGST"} (incl.)</dt><dd className="text-right">{inr(totals.tax)}</dd>
            <dt className="border-t border-line pt-2 font-bold">Total</dt><dd className="border-t border-line pt-2 text-right font-tech text-lg font-bold"><MoneyText value={inr(totals.total)} /></dd>
          </dl>
          {priced.some((l) => l.overridden) && <p className="mt-3 rounded bg-warning-tint px-2 py-1.5 text-xs font-semibold text-warning">Price override: {inr(priced.reduce((n, l) => n + (l.list - l.unit) * l.qty, 0))} below list</p>}
        </Card>
      </div>
    </div>
  );
}
