"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BadgeCheck, Building2, CheckCircle2, Clock, FileText, Layers, PackageCheck, ReceiptText, RotateCcw, ShoppingCart } from "lucide-react";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { QuoteModal } from "@/components/product/WholesalePanel";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClass } from "@/components/ui/Button";
import { Checkbox, Field, SelectInput, TextInput } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { quoteStore, tradeStore } from "@/lib/demo-stores";
import { cn, percentOff } from "@/lib/format";
import { AUTO_APPROVE_MS, GSTIN_RE, applyForTrade, approveTrade, type TradeApplication } from "@/lib/trade";

export type ProgrammeItem = {
  slug: string;
  name: string;
  brandName: string;
  collectionName: string;
  image: string;
  retailInr: number;
  moq: number;
  tiers: { min: number; price: number }[];
};

const BUSINESS_TYPES = ["Workshop or garage", "Dealer or retailer", "Custom builder", "Riding club or fleet", "Other"];
const VOLUMES = ["Under ₹50,000 a month", "₹50,000 – ₹2,00,000 a month", "Over ₹2,00,000 a month"];

/** A1 /wholesale: programme overview, tier table, trade application with mock approval, quotes. */
export function WholesaleLanding({ items, minOrderInr }: { items: ProgrammeItem[]; minOrderInr: number }) {
  const { format } = useCurrency();
  const hydrated = useHydrated();
  const trade = tradeStore.useValue();
  const quotes = quoteStore.useValue();
  const [quoteFor, setQuoteFor] = useState<ProgrammeItem | null>(null);
  const best = Math.max(...items.map((i) => percentOff(i.retailInr, i.tiers[i.tiers.length - 1].price)));

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-5 md:px-6 md:pb-24 lg:px-8">
      {/* Hero */}
      <section className="clip-slash relative overflow-hidden rounded-xl border border-line bg-surface">
        <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-brand-signal" />
        <div className="relative grid gap-6 p-5 pt-6 sm:p-8 md:grid-cols-[1.3fr_1fr] lg:p-12">
          <div>
            <p className="eyebrow">Neomoto Trade</p>
            <h1 className="mt-2 font-display text-[2rem] font-bold leading-[1.05] tracking-tight sm:text-[2.5rem] lg:text-[3.25rem]">
              Wholesale for workshops, <span className="text-brand">dealers and builders</span>
            </h1>
            <p className="mt-3 max-w-xl text-ink-2">
              Tier pricing from 5 units, lifted order limits, GST invoices with your GSTIN and a trade desk that answers in one business day.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#apply" className={buttonClass("primary", "md")}>Apply for a trade account <ArrowRight className="size-4" /></a>
              <a href="#programme" className={buttonClass("secondary", "md")}>See tier prices</a>
            </div>
          </div>
          <dl className="nums grid grid-cols-2 content-center gap-x-6 gap-y-5 self-center rounded-lg bg-sunken p-5 md:p-7">
            {[
              { v: "5 units", l: "minimum per part (MOQ)" },
              { v: `Up to ${best}%`, l: "off retail at 25+ units" },
              { v: format(minOrderInr), l: "minimum trade order" },
              { v: "1 day", l: "application review" },
            ].map((s) => (
              <div key={s.l}>
                <dd className="font-display text-2xl font-bold md:text-[1.75rem]">{s.v}</dd>
                <dt className="text-xs text-ink-3">{s.l}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* How it works */}
      <section className="mt-12" aria-labelledby="how-h">
        <h2 id="how-h" className="flex items-center gap-3 text-2xl font-bold md:text-[1.875rem]">
          <span aria-hidden className="inline-block h-6 w-2.5 -skew-x-[12deg] rounded-[1px] bg-brand-signal" /> How trade buying works
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Building2, t: "Apply with your GSTIN", b: "Business name, contact and GSTIN. Takes two minutes." },
            { icon: BadgeCheck, t: "We approve the account", b: "Our trade desk checks the GSTIN within one business day." },
            { icon: Layers, t: "Tier prices in the cart", b: "Reach a part's MOQ and the tier price applies automatically." },
            { icon: ReceiptText, t: "B2B GST invoice", b: "Billed to your business with your GSTIN for input tax credit." },
          ].map((s, i) => (
            <li key={s.t} className="relative rounded-lg border border-line bg-surface p-5">
              <span className="nums absolute right-4 top-4 font-display text-3xl font-bold text-line-strong">{i + 1}</span>
              <s.icon className="size-6 text-brand" aria-hidden />
              <h3 className="mt-3 font-sans text-base font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm text-ink-2">{s.b}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Programme tier table */}
      <section id="programme" className="mt-12 scroll-mt-28" aria-labelledby="prog-h">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow mb-1.5">{items.length} parts in the programme</p>
            <h2 id="prog-h" className="flex items-center gap-3 text-2xl font-bold md:text-[1.875rem]">
              <span aria-hidden className="inline-block h-6 w-2.5 -skew-x-[12deg] rounded-[1px] bg-brand-signal" /> Tier prices per unit
            </h2>
          </div>
          <p className="text-sm text-ink-3">Prices include GST. Shown in your selected currency; trade orders are billed in INR.</p>
        </div>
        {/* Phones: one card per part */}
        <ul className="mt-5 space-y-3 md:hidden" data-testid="programme-cards">
          {items.map((p) => (
            <li key={p.slug} className="rounded-lg border border-line bg-surface p-4">
              <Link href={`/products/${p.slug}`} className="flex items-center gap-3">
                <span className="relative size-12 shrink-0 rounded-md border border-line bg-surface">
                  <Image src={p.image} unoptimized={p.image.endsWith(".svg")} alt="" fill sizes="48px" className="object-contain p-1" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-ink-3">{p.brandName} · retail {format(p.retailInr)}</span>
                  <span className="line-clamp-2 text-sm font-semibold">{p.name}</span>
                </span>
              </Link>
              <dl className="nums mt-3 grid grid-cols-3 gap-2 text-center text-sm">
                {p.tiers.map((t) => (
                  <div key={t.min} className="rounded-md bg-sunken px-1 py-2">
                    <dt className="text-xs text-ink-3">{t.min}+ units</dt>
                    <dd className="font-semibold">{format(t.price)}</dd>
                    <dd className="text-xs text-success">−{percentOff(p.retailInr, t.price)}%</dd>
                  </div>
                ))}
              </dl>
              <button type="button" onClick={() => setQuoteFor(p)} className="mt-2 text-xs font-semibold text-brand hover:underline">Request bulk quote</button>
            </li>
          ))}
        </ul>
        <div className="mt-5 hidden overflow-hidden rounded-lg border border-line bg-surface md:block">
          <div className="relative overflow-x-auto">
            <table className="nums w-full min-w-[720px] text-sm" data-testid="programme-table">
              <thead className="bg-sunken text-left text-xs text-ink-3">
                <tr>
                  <th className="px-4 py-3 font-semibold">Part</th>
                  <th className="px-3 py-3 text-right font-semibold">Retail</th>
                  {items[0]?.tiers.map((t, i) => (
                    <th key={t.min} className="px-3 py-3 text-right font-semibold">{items[0].tiers[i + 1] ? `${t.min}–${items[0].tiers[i + 1].min - 1}` : `${t.min}+`} units</th>
                  ))}
                  <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.slug} className="border-t border-line">
                    <td className="px-4 py-3">
                      <Link href={`/products/${p.slug}`} className="flex items-center gap-3 hover:text-brand">
                        <span className="relative size-12 shrink-0 rounded-md border border-line bg-surface">
                          <Image src={p.image} unoptimized={p.image.endsWith(".svg")} alt="" fill sizes="48px" className="object-contain p-1" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs text-ink-3">{p.brandName} · {p.collectionName}</span>
                          <span className="line-clamp-1 font-semibold">{p.name}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-right text-ink-2">{format(p.retailInr)}</td>
                    {p.tiers.map((t) => (
                      <td key={t.min} className="px-3 py-3 text-right">
                        <span className="font-semibold">{format(t.price)}</span>
                        <span className="block text-xs text-success">−{percentOff(p.retailInr, t.price)}%</span>
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => setQuoteFor(p)} className="whitespace-nowrap text-xs font-semibold text-brand hover:underline">Bulk quote</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-3 text-sm text-ink-2">
          Need a part that isn&apos;t listed, or 100+ units? Every product page has a <b>Request bulk quote</b> button.
        </p>
      </section>

      {/* Application and status */}
      <section id="apply" className="mt-12 scroll-mt-28 grid gap-6 lg:grid-cols-[1fr_380px]" aria-labelledby="apply-h">
        <div className="rounded-lg border border-line bg-surface p-5 md:p-7">
          <h2 id="apply-h" className="flex items-center gap-3 text-2xl font-bold">
            <span aria-hidden className="inline-block h-6 w-2.5 -skew-x-[12deg] rounded-[1px] bg-brand-signal" /> Trade account
          </h2>
          {!hydrated ? <Skeleton className="mt-5 h-80" /> : trade ? <TradeStatus /> : <ApplyForm />}
        </div>
        <aside className="space-y-4">
          <div className="rounded-lg border border-line bg-surface p-5">
            <h3 className="font-sans text-base font-semibold">What a trade account gets</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-2">
              {[
                "Tier prices on programme parts from the MOQ",
                "Retail per-order limits lifted (up to stock)",
                "B2B GST invoice with your GSTIN",
                "Bulk quotes for anything else within 1 business day",
                "Priority dispatch from Bengaluru",
              ].map((t) => (
                <li key={t} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-line bg-surface p-5">
            <h3 className="font-sans text-base font-semibold">Sample B2B invoice</h3>
            <p className="mt-1 text-sm text-ink-2">See how a trade order is billed: buyer GSTIN, HSN, tax split and tier prices.</p>
            <Link href="/wholesale/invoice-preview" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"><FileText className="size-4" /> Open invoice preview</Link>
          </div>
          {hydrated && quotes.length > 0 && (
            <div className="rounded-lg border border-line bg-surface p-5" data-testid="my-quotes">
              <h3 className="font-sans text-base font-semibold">Your quote requests</h3>
              <ul className="mt-3 divide-y divide-line text-sm">
                {quotes.slice(0, 5).map((q) => (
                  <li key={q.id} className="py-2">
                    <p className="flex justify-between gap-2"><span className="nums font-semibold">{q.id}</span><Badge tone="info">Received</Badge></p>
                    <p className="nums line-clamp-1 text-ink-2">{q.qty} × {q.productName}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </section>

      {/* FAQ */}
      <section className="mt-12 max-w-3xl" aria-labelledby="tfaq-h">
        <h2 id="tfaq-h" className="text-xl font-bold">Trade questions</h2>
        <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
          {[
            ["Can I mix parts to reach the trade minimum?", `Yes. The ${format(minOrderInr)} minimum counts every trade-priced line together. Each part still needs its own MOQ for the tier price.`],
            ["Do I need a GSTIN?", "Yes, for a trade account. Without one you can still ask for a bulk quote on any product page."],
            ["Can I pay by credit, cheque or bank transfer?", "Trade orders use the normal checkout (UPI, cards, netbanking, EMI). Credit terms are agreed with the trade desk after your first orders."],
            ["Do returns work differently?", "Trade orders follow the same 7-day replacement policy for faults. Fitment returns are agreed case by case."],
          ].map(([q, a]) => (
            <div key={q} className="py-4">
              <dt className="font-semibold">{q}</dt>
              <dd className="mt-1 text-ink-2">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {quoteFor && <QuoteModal open onClose={() => setQuoteFor(null)} product={{ slug: quoteFor.slug, name: quoteFor.name }} minQty={quoteFor.moq} trade={trade} />}
    </div>
  );
}

function ApplyForm() {
  const [f, setF] = useState<TradeApplication>({ businessName: "", contact: "", email: "", phone: "", gstin: "", city: "", type: BUSINESS_TYPES[0], volume: VOLUMES[0] });
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof TradeApplication | "agree", string>>>({});
  const set = (k: keyof TradeApplication) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: k === "gstin" ? e.target.value.toUpperCase().slice(0, 15) : e.target.value }));

  const fillDemo = () => {
    setF({ businessName: "Demo Garage Pvt Ltd", contact: "Demo Owner", email: "trade@example.com", phone: "9000000002", gstin: "29ABCDE1234F1Z5", city: "Bengaluru", type: BUSINESS_TYPES[0], volume: VOLUMES[1] });
    setAgree(true);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: typeof errors = {};
    if (!f.businessName.trim()) err.businessName = "Enter the registered business name.";
    if (!f.contact.trim()) err.contact = "Who should we talk to?";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) err.email = "Enter a valid email address.";
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, "").slice(-10))) err.phone = "Enter a 10-digit Indian mobile number.";
    if (!GSTIN_RE.test(f.gstin.trim())) err.gstin = "A GSTIN has 15 characters, like 29ABCDE1234F1Z5.";
    if (!f.city.trim()) err.city = "Enter your city.";
    if (!agree) err.agree = "Please accept the trade terms.";
    setErrors(err);
    if (Object.keys(err).length) {
      document.getElementById(`ta-${Object.keys(err)[0]}`)?.focus();
      return;
    }
    applyForTrade(f);
  };

  return (
    <form onSubmit={submit} noValidate className="mt-5" data-testid="trade-apply">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-info-tint px-3 py-2 text-sm text-info">
        <span>Demo form: nothing is sent. Approval is simulated a few seconds after you apply.</span>
        <button type="button" onClick={fillDemo} className="font-semibold underline-offset-2 hover:underline" data-testid="trade-fill">Fill demo details</button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field id="ta-businessName" label="Business name" error={errors.businessName}><TextInput id="ta-businessName" value={f.businessName} onChange={set("businessName")} autoComplete="organization" invalid={!!errors.businessName} /></Field>
        <Field id="ta-contact" label="Contact person" error={errors.contact}><TextInput id="ta-contact" value={f.contact} onChange={set("contact")} autoComplete="name" invalid={!!errors.contact} /></Field>
        <Field id="ta-email" label="Work email" error={errors.email}><TextInput id="ta-email" type="email" value={f.email} onChange={set("email")} autoComplete="email" invalid={!!errors.email} /></Field>
        <Field id="ta-phone" label="Mobile" error={errors.phone}><TextInput id="ta-phone" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel-national" invalid={!!errors.phone} /></Field>
        <Field id="ta-gstin" label="GSTIN" error={errors.gstin} hint="Printed on your GST registration certificate."><TextInput id="ta-gstin" value={f.gstin} onChange={set("gstin")} placeholder="29ABCDE1234F1Z5" className="nums uppercase" invalid={!!errors.gstin} /></Field>
        <Field id="ta-city" label="City" error={errors.city}><TextInput id="ta-city" value={f.city} onChange={set("city")} autoComplete="address-level2" invalid={!!errors.city} /></Field>
        <Field id="ta-type" label="Business type"><SelectInput id="ta-type" value={f.type} onChange={set("type")}>{BUSINESS_TYPES.map((t) => <option key={t}>{t}</option>)}</SelectInput></Field>
        <Field id="ta-volume" label="Expected monthly purchase"><SelectInput id="ta-volume" value={f.volume} onChange={set("volume")}>{VOLUMES.map((t) => <option key={t}>{t}</option>)}</SelectInput></Field>
      </div>
      <div className="mt-4">
        <Checkbox id="ta-agree" checked={agree} onChange={setAgree}>I confirm the GSTIN belongs to this business and accept the trade terms (placeholder terms for the prototype).</Checkbox>
        {errors.agree && <p className="mt-1 text-xs font-semibold text-danger" role="alert">{errors.agree}</p>}
      </div>
      <Button type="submit" className="mt-5 w-full sm:w-auto">Submit application</Button>
    </form>
  );
}

function TradeStatus() {
  const trade = tradeStore.useValue()!;
  const pending = trade.status === "pending";
  const [now, setNow] = useState(() => Date.now());

  // Mock approval: a pending application approves itself a few seconds after it was submitted.
  useEffect(() => {
    if (!pending) return;
    const due = Date.parse(trade.appliedAt ?? new Date().toISOString()) + AUTO_APPROVE_MS;
    const tick = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= due) approveTrade("auto");
    }, 500);
    return () => clearInterval(tick);
  }, [pending, trade.appliedAt]);

  const left = pending ? Math.max(0, Math.ceil((Date.parse(trade.appliedAt ?? "") + AUTO_APPROVE_MS - now) / 1000)) : 0;

  return (
    <div className="mt-5" data-testid="trade-status">
      <div className={cn("flex items-start gap-3 rounded-lg p-4", pending ? "bg-warning-tint" : "bg-success-tint")}>
        {pending ? <Clock className="mt-0.5 size-6 shrink-0 text-warning" /> : <BadgeCheck className="mt-0.5 size-6 shrink-0 text-success" />}
        <div className="min-w-0">
          <p className="font-display text-lg font-bold">{pending ? "Application under review" : "Trade account active"}</p>
          <p className="text-sm text-ink-2">
            {pending
              ? `Our trade desk is checking the GSTIN. Demo: approves automatically in ${Number.isFinite(left) ? left : 0}s, or approve it from the admin's trade approvals.`
              : `${trade.tier ?? "Workshop"} tier · tier prices now apply in your cart once a part reaches its MOQ.`}
          </p>
        </div>
      </div>
      <dl className="nums mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
        <div><dt className="text-ink-3">Business</dt><dd className="font-semibold">{trade.businessName}</dd></div>
        <div><dt className="text-ink-3">GSTIN</dt><dd className="font-semibold">{trade.gstin}</dd></div>
        {trade.id && <div><dt className="text-ink-3">Application</dt><dd>{trade.id}</dd></div>}
        <div><dt className="text-ink-3">Email</dt><dd className="break-all">{trade.email}</dd></div>
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        {pending ? (
          <Button onClick={() => approveTrade("auto")} data-testid="trade-approve-now">Demo: approve now</Button>
        ) : (
          <>
            <Link href="/products/neo-mx-exhaust-ktm" className={buttonClass("primary", "md")}><ShoppingCart className="size-4" /> Try it on a trade part</Link>
            <Link href="/wholesale/invoice-preview" className={buttonClass("secondary", "md")}><FileText className="size-4" /> B2B invoice preview</Link>
          </>
        )}
        <Link href="/admin/wholesale" className={buttonClass("ghost", "md")}><PackageCheck className="size-4" /> See it in admin</Link>
        <button type="button" onClick={() => tradeStore.set(null)} className="inline-flex items-center gap-1 text-sm font-semibold text-ink-3 hover:text-ink">
          <RotateCcw className="size-3.5" /> Reset demo
        </button>
      </div>
    </div>
  );
}
