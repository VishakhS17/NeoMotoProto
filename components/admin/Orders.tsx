"use client";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ExternalLink, FileText, Truck } from "lucide-react";
import { useCommerce, useHydrated } from "@/components/providers/CommerceProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { addNote, isPaidOrder, manualTracking, ordersStore, pushToCourier } from "@/lib/admin-orders";
import { METHOD_LABEL, TRACK_STAGES, statusLabel, type Order } from "@/lib/orders";
import { cn } from "@/lib/format";
import { AdminHeader, Card, DemoNote, field, inr, tbl } from "./ui";

const FILTERS: { id: string; label: string; match: (o: Order) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "to_ship", label: "To ship", match: (o) => isPaidOrder(o) && !["cancelled", "refunded"].includes(o.status) && o.fulfilment.stage < 3 },
  { id: "shipped", label: "In transit", match: (o) => o.fulfilment.stage >= 3 && o.fulfilment.stage < 5 },
  { id: "delivered", label: "Delivered", match: (o) => o.fulfilment.stage >= 5 },
  { id: "payment", label: "Payment issues", match: (o) => ["payment_failed", "payment_pending", "awaiting_payment", "confirming"].includes(o.status) },
  { id: "hold", label: "On hold", match: (o) => o.status === "on_hold" },
  { id: "cod", label: "COD", match: (o) => o.payment.method === "cod" },
  { id: "intl", label: "International", match: (o) => o.shipping.type === "international" },
  { id: "trade", label: "Trade", match: (o) => !!o.trade },
];

export function OrdersList() {
  const hydrated = useHydrated();
  const orders = ordersStore.useValue();
  const params = useSearchParams();
  const [filter, setFilter] = useState(params.get("f") ?? "all");
  const [q, setQ] = useState("");
  const f = FILTERS.find((x) => x.id === filter) ?? FILTERS[0];
  const shown = orders.filter(f.match).filter((o) => !q || [o.number, o.address.name, o.email, o.address.city].join(" ").toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <AdminHeader
        eyebrow="Sales"
        title="Orders"
        description="Every order placed in this browser's demo store, plus seeded mock orders. Open one to book the courier or update tracking by hand."
        actions={<Link href="/admin/orders/new" className="inline-flex h-9 items-center rounded-md bg-brand px-3 text-sm font-semibold text-white hover:bg-brand-strong">Manual order</Link>}
      />
      <Card bodyClass="p-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
          {FILTERS.map((x) => {
            const n = hydrated ? orders.filter(x.match).length : 0;
            return (
              <button
                key={x.id}
                type="button"
                onClick={() => setFilter(x.id)}
                aria-pressed={filter === x.id}
                className={cn("nums rounded-full border px-3 py-1 text-sm", filter === x.id ? "border-ink bg-ink text-white" : "border-line text-ink-2 hover:border-ink-3")}
              >
                {x.label} <span className={filter === x.id ? "text-white/70" : "text-ink-3"}>{n}</span>
              </button>
            );
          })}
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search number, name, city" aria-label="Search orders" className={cn(field, "ml-auto w-64")} />
        </div>
        {!hydrated ? (
          <div className="p-5"><Skeleton className="h-64" /></div>
        ) : shown.length === 0 ? (
          <p className="p-10 text-center text-sm text-ink-3">No orders match this view.</p>
        ) : (
          <div className={tbl.wrap}>
            <table className={tbl.table} data-testid="admin-orders">
              <thead className={tbl.thead}>
                <tr>
                  <th className={tbl.th}>Order</th><th className={tbl.th}>Date</th><th className={tbl.th}>Customer</th><th className={tbl.th}>Items</th>
                  <th className={tbl.th}>Payment</th><th className={tbl.th}>Courier</th><th className={tbl.th}>Status</th><th className={`${tbl.th} text-right`}>Total</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((o) => {
                  const s = statusLabel(o);
                  return (
                    <tr key={o.id} className={tbl.tr}>
                      <td className={tbl.td}>
                        <Link href={`/admin/orders/${o.id}`} className="font-semibold text-brand hover:underline">{o.number}</Link>
                        <span className="mt-0.5 flex gap-1">{o.trade && <Badge tone="info">Trade</Badge>}{o.shipping.type === "international" && <Badge tone="neutral">{o.address.country}</Badge>}{o.demo && <Badge tone="neutral">Mock</Badge>}</span>
                      </td>
                      <td className={`${tbl.td} whitespace-nowrap text-ink-2`}>{new Date(o.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</td>
                      <td className={tbl.td}>{o.address.company ?? o.address.name}<span className="block text-xs text-ink-3">{o.address.city}{o.guest ? " · guest" : ""}</span></td>
                      <td className={tbl.td}>{o.lines.reduce((n, l) => n + l.qty, 0)}</td>
                      <td className={tbl.td}>{METHOD_LABEL[o.payment.method]}<span className="block text-xs capitalize text-ink-3">{o.payment.status}</span></td>
                      <td className={`${tbl.td} text-ink-2`}>{o.shipping.carrierName}<span className="block text-xs text-ink-3">{o.fulfilment.awb ?? "Not booked"}</span></td>
                      <td className={tbl.td}><Badge tone={s.tone}>{s.label}</Badge></td>
                      <td className={`${tbl.td} text-right font-semibold`}>{inr(o.totals.total)}{o.currency.code !== "INR" && <span className="block text-xs font-normal text-ink-3">charged in {o.currency.code}</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export function AdminOrderDetail({ id }: { id: string }) {
  const hydrated = useHydrated();
  const orders = ordersStore.useValue();
  const config = useCommerce();
  const { toast } = useToast();
  const o = orders.find((x) => x.id === id);
  const [carrierId, setCarrierId] = useState<string>("");
  const [awb, setAwb] = useState("");
  const [stage, setStage] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [internal, setInternal] = useState("");
  const [busy, setBusy] = useState(false);

  if (!hydrated) return <Skeleton className="h-96" />;
  if (!o)
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-semibold">Order not found in this browser</p>
        <Link href="/admin/orders" className="mt-2 inline-block text-sm font-semibold text-brand hover:underline">Back to orders</Link>
      </div>
    );

  const s = statusLabel(o);
  const shippable = isPaidOrder(o) && !["cancelled", "refunded", "on_hold"].includes(o.status);
  const domestic = o.shipping.type === "domestic";
  const chosen = carrierId || o.shipping.carrierId || config.carriers[0].id;
  const carrier = config.carriers.find((c) => c.id === chosen) ?? config.carriers[0];
  const curStage = stage ?? Math.min(TRACK_STAGES.length - 1, o.fulfilment.stage + 1);

  const book = (fail: boolean) => {
    setBusy(true);
    setTimeout(() => {
      pushToCourier(o.id, carrier, fail);
      setBusy(false);
      toast(fail ? { tone: "error", title: "Courier booking failed", body: "Simulated API timeout. Nothing was booked." } : { tone: "success", title: `Booked with ${carrier.name}`, body: "AWB generated (mock). The order page shows it now." });
    }, 700);
  };

  return (
    <div>
      <Link href="/admin/orders" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-ink-2 hover:text-brand"><ArrowLeft className="size-4" /> Orders</Link>
      <AdminHeader
        title={`Order ${o.number}`}
        description={<span className="flex flex-wrap items-center gap-2">{new Date(o.createdAt).toLocaleString("en-IN")} · <Badge tone={s.tone}>{s.label}</Badge>{o.trade && <Badge tone="info">Trade · {o.trade.gstin}</Badge>}{o.guest && <Badge tone="neutral">Guest</Badge>}</span>}
        actions={
          <>
            <Link href={`/invoice/${o.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold hover:bg-sunken"><FileText className="size-4" /> Invoice</Link>
            <Link href={`/orders/${o.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-3 text-sm font-semibold hover:bg-sunken">Customer view <ExternalLink className="size-3.5" /></Link>
          </>
        }
      />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <Card title="Items" bodyClass="p-0">
            <table className={tbl.table}>
              <thead className={tbl.thead}><tr><th className={tbl.th}>Part</th><th className={tbl.th}>HSN</th><th className={`${tbl.th} text-right`}>Qty</th><th className={`${tbl.th} text-right`}>Unit</th><th className={`${tbl.th} text-right`}>Amount</th></tr></thead>
              <tbody>
                {o.lines.map((l) => (
                  <tr key={l.key} className={tbl.tr}>
                    <td className={tbl.td}>
                      <span className="flex items-center gap-3">
                        <span className="relative size-10 shrink-0 rounded border border-line"><Image src={l.image} unoptimized={l.image.endsWith(".svg")} alt="" fill sizes="40px" className="object-contain p-0.5" /></span>
                        <span><span className="font-semibold">{l.name}</span>{l.variantLabel && <span className="block text-xs text-ink-3">{l.variantLabel}</span>}{o.trade?.tierKeys.includes(l.key) && <span className="block text-xs text-success">Trade tier price</span>}</span>
                      </span>
                    </td>
                    <td className={tbl.td}>{l.hsn}</td>
                    <td className={`${tbl.td} text-right`}>{l.qty}</td>
                    <td className={`${tbl.td} text-right`}>{inr(l.unitInr)}</td>
                    <td className={`${tbl.td} text-right font-semibold`}>{inr(l.unitInr * l.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="nums ml-auto grid max-w-xs grid-cols-[1fr_auto] gap-x-6 gap-y-1 p-5 text-sm">
              <dt className="text-ink-2">Subtotal</dt><dd className="text-right">{inr(o.totals.subtotal)}</dd>
              {o.totals.discount > 0 && <><dt className="text-ink-2">Coupon {o.coupon?.code}</dt><dd className="text-right text-success">−{inr(o.totals.discount)}</dd></>}
              <dt className="text-ink-2">Shipping</dt><dd className="text-right">{o.totals.shipping ? inr(o.totals.shipping) : "Free"}</dd>
              {o.totals.codFee > 0 && <><dt className="text-ink-2">COD fee</dt><dd className="text-right">{inr(o.totals.codFee)}</dd></>}
              <dt className="text-ink-2">GST included</dt><dd className="text-right">{inr(o.totals.tax)}</dd>
              <dt className="border-t border-line pt-1 font-bold">Total</dt><dd className="border-t border-line pt-1 text-right font-bold">{inr(o.totals.total)}</dd>
            </dl>
          </Card>

          <Card title={<span className="flex items-center gap-2"><Truck className="size-4 text-brand" /> Fulfilment</span>}>
            <ol className="flex flex-wrap gap-x-1 gap-y-2" aria-label="Shipment stages">
              {TRACK_STAGES.map((t, i) => (
                <li key={t} className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", i <= o.fulfilment.stage ? "bg-success-tint text-success" : "bg-sunken text-ink-3")}>{i + 1}. {t}</li>
              ))}
            </ol>
            <p className="nums mt-3 text-sm text-ink-2">Courier: <b className="text-ink">{o.shipping.carrierName}</b> · AWB <b className="text-ink">{o.fulfilment.awb ?? "not booked"}</b>{o.fulfilment.courierNote && <span className="ml-2 font-semibold text-danger">{o.fulfilment.courierNote}</span>}</p>

            {!shippable ? (
              <DemoNote className="mt-4">This order can&apos;t ship yet: {s.label.toLowerCase()}. Courier booking unlocks once it is paid or COD-confirmed.</DemoNote>
            ) : (
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-md border border-line p-4" data-testid="courier-push">
                  <h3 className="font-sans text-sm font-semibold">Push to courier</h3>
                  {domestic ? (
                    <>
                      <label className="mt-2 block text-xs font-semibold text-ink-3">Courier
                        <select value={chosen} onChange={(e) => setCarrierId(e.target.value)} className={cn(field, "mt-1")}>
                          {config.carriers.map((c) => <option key={c.id} value={c.id}>{c.name}{o.payment.method === "cod" && !c.supportsCod ? " (no COD)" : ""}</option>)}
                        </select>
                      </label>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button size="sm" loading={busy} disabled={o.payment.method === "cod" && !carrier.supportsCod} onClick={() => book(false)}>{o.fulfilment.awb ? "Rebook" : "Book pickup"}</Button>
                        <Button size="sm" variant="ghost" disabled={busy} onClick={() => book(true)}>Simulate API failure</Button>
                      </div>
                      {o.payment.method === "cod" && !carrier.supportsCod && <p className="mt-2 text-xs font-semibold text-warning">{carrier.name} doesn&apos;t collect cash. Pick another courier for a COD order.</p>}
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-ink-2">International parcels are booked by hand with the zone carrier. Use manual tracking.</p>
                  )}
                </div>
                <form
                  className="rounded-md border border-line p-4"
                  data-testid="manual-tracking"
                  onSubmit={(e) => {
                    e.preventDefault();
                    manualTracking(o.id, awb.trim(), curStage, note.trim());
                    setAwb(""); setNote(""); setStage(null);
                    toast({ tone: "success", title: "Tracking updated", body: `${TRACK_STAGES[curStage]} · shown on the customer's order page.` });
                  }}
                >
                  <h3 className="font-sans text-sm font-semibold">Manual tracking</h3>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <label className="block text-xs font-semibold text-ink-3">AWB / tracking no.
                      <input value={awb} onChange={(e) => setAwb(e.target.value.toUpperCase())} placeholder={o.fulfilment.awb ?? "e.g. DHL1234567"} className={cn(field, "nums mt-1")} />
                    </label>
                    <label className="block text-xs font-semibold text-ink-3">Stage
                      <select value={curStage} onChange={(e) => setStage(Number(e.target.value))} className={cn(field, "mt-1")}>
                        {TRACK_STAGES.map((t, i) => <option key={t} value={i}>{t}</option>)}
                      </select>
                    </label>
                  </div>
                  <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for the timeline (optional)" aria-label="Tracking note" className={cn(field, "mt-2")} />
                  <Button size="sm" type="submit" className="mt-3">Update tracking</Button>
                </form>
              </div>
            )}
          </Card>

          <Card title="Activity">
            <ol className="space-y-3 text-sm">
              {[...o.events].reverse().map((e, i) => (
                <li key={i} className="flex gap-3">
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", e.tone === "bad" ? "bg-danger" : e.tone === "warn" ? "bg-warning" : e.tone === "ok" ? "bg-success" : "bg-line-strong")} />
                  <span className="min-w-0 flex-1"><span className="text-ink">{e.text}</span><span className="nums block text-xs text-ink-3">{new Date(e.at).toLocaleString("en-IN")} · {e.who}</span></span>
                </li>
              ))}
            </ol>
            <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (internal.trim()) { addNote(o.id, internal.trim()); setInternal(""); } }}>
              <input value={internal} onChange={(e) => setInternal(e.target.value)} placeholder="Add an internal note" aria-label="Internal note" className={field} />
              <Button size="sm" variant="secondary" type="submit">Add</Button>
            </form>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Customer">
            <p className="font-semibold">{o.address.company ?? o.address.name}</p>
            {o.address.company && <p className="text-sm">{o.address.name}</p>}
            <p className="break-all text-sm text-ink-2">{o.email}</p>
            <p className="nums text-sm text-ink-2">{o.phone}</p>
            <p className="mt-3 text-xs font-semibold text-ink-3">Ship to</p>
            <p className="text-sm text-ink-2">{o.address.line1}{o.address.line2 ? `, ${o.address.line2}` : ""}, {o.address.city}{o.address.region ? `, ${o.address.region}` : ""} {o.address.postal}, {o.address.countryName}</p>
            {o.address.taxId && <p className="nums mt-2 text-sm"><span className="text-ink-3">GSTIN / tax ID</span> <b>{o.address.taxId}</b></p>}
            {o.gift && <p className="mt-2 rounded bg-brand-tint px-2 py-1 text-xs font-semibold text-brand-strong">Gift order{o.gift.wrap ? " · wrap" : ""}{o.gift.hidePrices ? " · hide prices" : ""}</p>}
          </Card>
          <Card title="Payment">
            <dl className="nums grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-ink-3">Method</dt><dd>{METHOD_LABEL[o.payment.method]}{o.payment.detail ? ` · ${o.payment.detail}` : ""}</dd>
              <dt className="text-ink-3">Status</dt><dd className="capitalize">{o.payment.status}</dd>
              <dt className="text-ink-3">Attempts</dt><dd>{o.payment.attempts.length}</dd>
              {o.payment.paidAmountInr != null && <><dt className="text-ink-3">Received</dt><dd>{inr(o.payment.paidAmountInr)}</dd></>}
              <dt className="text-ink-3">Currency</dt><dd>{o.currency.code}{o.currency.code !== "INR" ? ` @ ${o.currency.ratePerInr}` : ""}</dd>
            </dl>
            {o.status === "on_hold" && <p className="mt-3 rounded bg-warning-tint px-2 py-1.5 text-xs font-semibold text-warning">Amount mismatch: review with the gateway before shipping.</p>}
          </Card>
          <Card title="Shipping">
            <p className="text-sm">{o.shipping.carrierName}</p>
            <p className="nums text-sm text-ink-2">{o.shipping.type === "international" ? o.shipping.zoneName : "Domestic"} · {o.shipping.etaMin}–{o.shipping.etaMax} days · {o.shipping.chargeInr ? inr(o.shipping.chargeInr) : "free"}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
