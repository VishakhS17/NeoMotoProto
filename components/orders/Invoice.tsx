"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useCommerce, useHydrated } from "@/components/providers/CommerceProvider";
import { Button, buttonClass } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { amountInWords, stateCode } from "@/lib/india";
import { METHOD_LABEL, money, ordersStore, type Order } from "@/lib/orders";
import type { StoreInfo } from "@/lib/commerce-types";
import { cn } from "@/lib/format";
import { OrderNotFound } from "./OrderDetail";

const r = (n: number) => n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** C3 PDF-style GST invoice with HSN/SAC codes, CGST+SGST or IGST, and amount in words. Print to save as PDF. */
export function Invoice({ id }: { id: string }) {
  const hydrated = useHydrated();
  const orders = ordersStore.useValue();
  const { store } = useCommerce();
  const o = orders.find((x) => x.id === id);
  if (!hydrated) return <div className="mx-auto max-w-[210mm] p-6"><Skeleton className="h-[60vh]" /></div>;
  if (!o) return <OrderNotFound />;
  return <InvoiceView o={o} store={store} back={{ href: `/orders/${o.id}`, label: "Back to order" }} />;
}

/** The invoice document itself. Also used by the A1 B2B invoice preview with an unsaved sample order. */
export function InvoiceView({ o, store, back, banner }: { o: Order; store: StoreInfo; back: { href: string; label: string }; banner?: React.ReactNode }) {
  const [giftReceipt, setGiftReceipt] = useState(false);

  const t = o.totals;
  const intra = t.supply === "intra";
  const exp = t.supply === "export";
  const invNo = `NM/26-27/${o.number.replace(/\D/g, "").padStart(6, "0")}`;
  const placeOfSupply = exp ? `Outside India (${o.address.countryName})` : `${o.address.region ?? ""} (${stateCode(o.address.region ?? "") ?? "—"})`;
  const hide = giftReceipt;
  const roundOff = Math.round(t.total) - t.total;

  return (
    <div className="min-h-dvh bg-sunken py-6 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <Link href={back.href} className={buttonClass("ghost", "sm")}><ArrowLeft className="size-4" /> {back.label}</Link>
        <div className="flex flex-wrap items-center gap-4">
          {o.gift && <Checkbox id="inv-gift" checked={giftReceipt} onChange={setGiftReceipt}>Gift receipt (no prices)</Checkbox>}
          <Button size="sm" onClick={() => window.print()}><Printer className="size-4" /> Print or save as PDF</Button>
        </div>
      </div>

      {banner && <div className="mx-auto mb-4 max-w-[210mm] px-4 print:hidden">{banner}</div>}
      <article className="doc-print mx-auto max-w-[210mm] bg-white p-6 text-[12px] leading-snug text-ink shadow-pop print:max-w-none print:p-0 print:shadow-none md:p-10" data-testid="invoice">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-4">
          <div>
            <Logo className="text-[1.6rem]" />
            <p className="mt-2 font-semibold">{store.legalName}</p>
            <p className="text-ink-2">{store.address}</p>
            <p className="nums text-ink-2">GSTIN {store.gstin} · State code {store.stateCode}</p>
            <p className="text-ink-2">{store.email} · {store.supportPhone}</p>
          </div>
          <div className="text-right">
            <p className="font-sans text-xl font-bold">{hide ? "Gift receipt" : exp ? "Export invoice" : o.trade ? "Tax invoice · B2B" : "Tax invoice"}</p>
            <p className="text-ink-3">Original for recipient{o.trade && !hide ? " · Reverse charge: No" : ""}</p>
            <dl className="nums mt-2 grid grid-cols-[auto_auto] justify-end gap-x-3 gap-y-0.5 text-left">
              <dt className="text-ink-3">Invoice no.</dt><dd className="font-semibold">{invNo}</dd>
              <dt className="text-ink-3">Invoice date</dt><dd>{new Date(o.payment.paidAt ?? o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</dd>
              <dt className="text-ink-3">Order no.</dt><dd>{o.number}</dd>
              <dt className="text-ink-3">Place of supply</dt><dd>{placeOfSupply}</dd>
            </dl>
          </div>
        </header>

        <section className="grid gap-4 border-b border-line py-4 sm:grid-cols-2">
          <div>
            <p className="condensed text-[10px] font-bold uppercase tracking-wider text-ink-3">Bill to</p>
            <p className="mt-1 font-semibold">{o.address.company ?? o.address.name}</p>
            {o.address.company && <p>{o.address.name}</p>}
            <p className="text-ink-2">{o.address.line1}{o.address.line2 ? `, ${o.address.line2}` : ""}, {o.address.city}{o.address.region ? `, ${o.address.region}` : ""} {o.address.postal}, {o.address.countryName}</p>
            {o.address.taxId && <p className="nums mt-0.5 font-semibold" data-testid="buyer-gstin">{exp ? "Tax ID" : "Buyer GSTIN"}: {o.address.taxId}</p>}
          </div>
          <div>
            <p className="condensed text-[10px] font-bold uppercase tracking-wider text-ink-3">Ship to</p>
            <p className="mt-1 font-semibold">{o.address.name}</p>
            <p className="text-ink-2">{o.address.line1}{o.address.line2 ? `, ${o.address.line2}` : ""}, {o.address.city}{o.address.region ? `, ${o.address.region}` : ""} {o.address.postal}, {o.address.countryName}</p>
            <p className="text-ink-2">{o.address.phone}</p>
          </div>
        </section>

        <div className="overflow-x-auto">
          <table className="nums mt-4 w-full min-w-[560px] border-collapse text-[11px]">
            <thead>
              <tr className="bg-sunken text-left">
                <th className="border border-line px-1.5 py-1.5">#</th>
                <th className="border border-line px-1.5 py-1.5">Description</th>
                <th className="border border-line px-1.5 py-1.5">HSN/SAC</th>
                <th className="border border-line px-1.5 py-1.5 text-right">Qty</th>
                {!hide && (
                  <>
                    <th className="border border-line px-1.5 py-1.5 text-right">Taxable value</th>
                    {intra ? (
                      <>
                        <th className="border border-line px-1.5 py-1.5 text-right">CGST %</th>
                        <th className="border border-line px-1.5 py-1.5 text-right">CGST</th>
                        <th className="border border-line px-1.5 py-1.5 text-right">SGST %</th>
                        <th className="border border-line px-1.5 py-1.5 text-right">SGST</th>
                      </>
                    ) : (
                      <>
                        <th className="border border-line px-1.5 py-1.5 text-right">IGST %</th>
                        <th className="border border-line px-1.5 py-1.5 text-right">IGST</th>
                      </>
                    )}
                    <th className="border border-line px-1.5 py-1.5 text-right">Amount (₹)</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {t.rows.map((row, i) => {
                const line = o.lines[i];
                return (
                  <tr key={i}>
                    <td className="border border-line px-1.5 py-1.5 align-top">{i + 1}</td>
                    <td className="border border-line px-1.5 py-1.5 align-top">
                      {row.label}
                      {line?.variantLabel && <span className="block text-ink-3">{line.variantLabel}</span>}
                      {line && o.trade?.tierKeys.includes(line.key) && !hide && (
                        <span className="block text-ink-3" data-testid="inv-tier">Trade tier price ₹{r(line.unitInr)}/unit (MRP ₹{r(line.mrpInr)})</span>
                      )}
                    </td>
                    <td className="border border-line px-1.5 py-1.5 align-top">{row.hsn}</td>
                    <td className="border border-line px-1.5 py-1.5 text-right align-top">{row.qty}</td>
                    {!hide && (
                      <>
                        <td className="border border-line px-1.5 py-1.5 text-right align-top">{r(row.taxable)}</td>
                        {intra ? (
                          <>
                            <td className="border border-line px-1.5 py-1.5 text-right align-top">{row.rate / 2}%</td>
                            <td className="border border-line px-1.5 py-1.5 text-right align-top">{r(row.cgst)}</td>
                            <td className="border border-line px-1.5 py-1.5 text-right align-top">{row.rate / 2}%</td>
                            <td className="border border-line px-1.5 py-1.5 text-right align-top">{r(row.sgst)}</td>
                          </>
                        ) : (
                          <>
                            <td className="border border-line px-1.5 py-1.5 text-right align-top">{exp ? "0%" : `${row.rate}%`}</td>
                            <td className="border border-line px-1.5 py-1.5 text-right align-top">{r(row.igst)}</td>
                          </>
                        )}
                        <td className="border border-line px-1.5 py-1.5 text-right align-top font-semibold">{r(row.gross)}</td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
            {!hide && (
              <tfoot>
                <tr className="font-semibold">
                  <td className="border border-line px-1.5 py-1.5" colSpan={4}>Total</td>
                  <td className="border border-line px-1.5 py-1.5 text-right">{r(t.taxable)}</td>
                  {intra ? (
                    <>
                      <td className="border border-line px-1.5 py-1.5" />
                      <td className="border border-line px-1.5 py-1.5 text-right">{r(t.rows.reduce((n, x) => n + x.cgst, 0))}</td>
                      <td className="border border-line px-1.5 py-1.5" />
                      <td className="border border-line px-1.5 py-1.5 text-right">{r(t.rows.reduce((n, x) => n + x.sgst, 0))}</td>
                    </>
                  ) : (
                    <>
                      <td className="border border-line px-1.5 py-1.5" />
                      <td className="border border-line px-1.5 py-1.5 text-right">{r(t.rows.reduce((n, x) => n + x.igst, 0))}</td>
                    </>
                  )}
                  <td className="border border-line px-1.5 py-1.5 text-right">{r(t.total)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {!hide && (
          <section className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
            <div className="text-ink-2">
              <p><b className="text-ink">Amount in words:</b> Rupees {amountInWords(Math.round(t.total))} only</p>
              {o.trade && <p className="nums mt-1">B2B supply to {o.trade.businessName}, GSTIN {o.trade.gstin}. The recipient may claim input tax credit on the GST shown.{o.trade.savingsInr > 0 ? ` Trade tier pricing saved ₹${r(o.trade.savingsInr)} against retail.` : ""}</p>}
              {t.discount > 0 && <p className="nums mt-1">Coupon {o.coupon?.code} of ₹{r(t.discount)} is applied to the item values above.</p>}
              {o.currency.code !== "INR" && <p className="nums mt-1">Charged as {money(o, t.total)} at the fixed demo rate ₹1 = {o.currency.symbol}{o.currency.ratePerInr}.</p>}
              {exp && <p className="mt-1">Supply meant for export under LUT without payment of IGST (prototype assumption; see HUMAN_TASKS.md).</p>}
              <p className="mt-1">Payment: {METHOD_LABEL[o.payment.method]}{o.payment.detail ? ` (${o.payment.detail})` : ""} · {o.payment.status === "paid" ? "Paid" : o.payment.method === "cod" ? "Due on delivery" : o.payment.status}</p>
            </div>
            <dl className="nums grid min-w-[220px] grid-cols-[1fr_auto] gap-x-4 gap-y-1 self-start rounded-md border border-line p-3">
              <dt className="text-ink-2">Taxable value</dt><dd className="text-right">₹{r(t.taxable)}</dd>
              {intra ? (
                <>
                  <dt className="text-ink-2">CGST</dt><dd className="text-right">₹{r(t.rows.reduce((n, x) => n + x.cgst, 0))}</dd>
                  <dt className="text-ink-2">SGST</dt><dd className="text-right">₹{r(t.rows.reduce((n, x) => n + x.sgst, 0))}</dd>
                </>
              ) : (
                <><dt className="text-ink-2">IGST</dt><dd className="text-right">₹{r(t.rows.reduce((n, x) => n + x.igst, 0))}</dd></>
              )}
              {Math.abs(roundOff) > 0.001 && <><dt className="text-ink-2">Round off</dt><dd className="text-right">₹{r(roundOff)}</dd></>}
              <dt className="border-t border-line pt-1 font-bold">Invoice total</dt><dd className="border-t border-line pt-1 text-right font-bold">₹{r(Math.round(t.total))}</dd>
            </dl>
          </section>
        )}
        {hide && o.gift?.message && <p className="mt-6 rounded-md border border-line p-4 text-center italic">“{o.gift.message}”</p>}

        <footer className={cn("mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4 text-ink-3")}>
          <p>Computer-generated invoice; no signature required.<br />Returns and replacements: neomoto.in/policies/refund</p>
          <p className="text-right">For {store.legalName}<br /><span className="text-[10px]">Design prototype · mock data · placeholder entity and GSTIN</span></p>
        </footer>
      </article>
      <p className="mt-4 text-center text-xs text-ink-3 print:hidden">Design prototype · mock data · not a live store</p>
    </div>
  );
}
