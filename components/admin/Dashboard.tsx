"use client";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Building2, CreditCard, PackageX, Star } from "lucide-react";
import { useCommerce, useHydrated } from "@/components/providers/CommerceProvider";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { isPaidOrder, ordersStore } from "@/lib/admin-orders";
import { statusLabel } from "@/lib/orders";
import { tradeStore } from "@/lib/demo-stores";
import type { AdminData } from "@/lib/data";
import { AdminHeader, Card, MiniBars, Stat, inr, tbl } from "./ui";

/** M1 dashboard: KPIs count paid orders only (failed, pending and cancelled orders are excluded). */
export function Dashboard({ data }: { data: Pick<AdminData, "kpiHistory" | "reviewQueue" | "trade"> }) {
  const hydrated = useHydrated();
  const config = useCommerce();
  const orders = ordersStore.useValue();
  const trade = tradeStore.useValue();
  const k = data.kpiHistory;
  const last7 = k.slice(-7);
  const prev7 = k.slice(-14, -7);
  const sum = (a: typeof k, f: (x: (typeof k)[number]) => number) => a.reduce((n, x) => n + f(x), 0);
  const pct = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : 0);

  const livePaid = orders.filter(isPaidOrder);
  const liveRevenue = livePaid.reduce((n, o) => n + o.totals.total, 0);
  const rev7 = sum(last7, (x) => x.revenueInr) + liveRevenue;
  const ord7 = sum(last7, (x) => x.paidOrders) + livePaid.length;
  const rev7p = sum(prev7, (x) => x.revenueInr);
  const ord7p = sum(prev7, (x) => x.paidOrders);
  const conv = (ord7 / sum(last7, (x) => x.visitors)) * 100;
  const convP = (ord7p / sum(prev7, (x) => x.visitors)) * 100;

  const failed = orders.filter((o) => o.status === "payment_failed" || o.status === "payment_pending");
  const onHold = orders.filter((o) => o.status === "on_hold");
  const toShip = orders.filter((o) => isPaidOrder(o) && o.status !== "cancelled" && o.status !== "refunded" && o.fulfilment.stage < 3);
  const lowStock = Object.values(config.products).filter((p) => p.stock <= 3);
  const pendingReviews = data.reviewQueue.length;
  const pendingTrade = data.trade.applications.length + (trade?.status === "pending" ? 1 : 0);

  const labels = k.map((x) => new Date(x.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }));

  // Top sellers from live paid orders, padded with catalogue best sellers for the demo.
  const tally = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of livePaid) for (const l of o.lines) {
    const t = tally.get(l.slug) ?? { name: l.name, qty: 0, revenue: 0 };
    tally.set(l.slug, { ...t, qty: t.qty + l.qty, revenue: t.revenue + l.unitInr * l.qty });
  }
  const top = [...tally.entries()].sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 5);

  return (
    <div>
      <AdminHeader
        eyebrow="Overview"
        title="Store overview"
        description="Paid orders only: failed, pending, on-hold and cancelled orders don't count towards revenue. Mock history plus the orders placed in this browser."
        actions={<Link href="/admin/orders/new" className="inline-flex h-9 items-center rounded-md bg-brand px-3 text-sm font-semibold text-white hover:bg-brand-strong">Create manual order</Link>}
      />
      {!hydrated ? (
        <Skeleton className="h-96" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4" data-testid="kpis">
            <Stat label="Revenue · last 7 days (paid)" value={inr(rev7)} delta={pct(rev7, rev7p)} hint="vs previous 7 days" />
            <Stat label="Paid orders · last 7 days" value={ord7.toLocaleString("en-IN")} delta={pct(ord7, ord7p)} hint="vs previous 7 days" />
            <Stat label="Average order value" value={inr(rev7 / Math.max(1, ord7))} hint="paid orders, GST included" />
            <Stat label="Conversion rate" value={`${conv.toFixed(2)}%`} delta={Math.round(((conv - convP) / convP) * 100)} hint="paid orders ÷ visitors" />
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_360px]">
            <Card title="Paid revenue · last 30 days" actions={<span className="text-xs text-ink-3">Hover a bar for the day</span>}>
              <MiniBars values={k.map((x) => x.revenueInr)} labels={labels} format={inr} />
              <dl className="nums mt-4 grid grid-cols-4 gap-3 border-t border-line pt-4 text-sm">
                <div><dt className="text-xs text-ink-3">30-day revenue</dt><dd className="font-semibold">{inr(sum(k, (x) => x.revenueInr))}</dd></div>
                <div><dt className="text-xs text-ink-3">COD share</dt><dd className="font-semibold">{Math.round((sum(k, (x) => x.codOrders) / sum(k, (x) => x.paidOrders)) * 100)}%</dd></div>
                <div><dt className="text-xs text-ink-3">Failed payments</dt><dd className="font-semibold">{sum(k, (x) => x.failedPayments)}</dd></div>
                <div><dt className="text-xs text-ink-3">Abandoned carts</dt><dd className="font-semibold">{sum(k, (x) => x.abandonedCarts)}</dd></div>
              </dl>
            </Card>
            <Card title="Needs attention">
              <ul className="space-y-1 text-sm" data-testid="attention">
                {[
                  { n: toShip.length, label: "orders to pack and ship", href: "/admin/orders?f=to_ship", icon: ArrowRight, tone: "text-brand" },
                  { n: failed.length, label: "failed or pending payments", href: "/admin/orders?f=payment", icon: CreditCard, tone: "text-danger" },
                  { n: onHold.length, label: "on hold for an amount check", href: "/admin/orders?f=hold", icon: AlertTriangle, tone: "text-warning" },
                  { n: lowStock.length, label: "parts low or sold out", href: "/admin/inventory", icon: PackageX, tone: "text-warning" },
                  { n: pendingReviews, label: "reviews to moderate", href: "/admin/reviews", icon: Star, tone: "text-info" },
                  { n: pendingTrade, label: "trade applications", href: "/admin/wholesale", icon: Building2, tone: "text-info" },
                ].map((r) => (
                  <li key={r.label}>
                    <Link href={r.href} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-sunken">
                      <r.icon className={`size-4 ${r.tone}`} />
                      <span className="nums w-7 font-display text-lg font-bold">{r.n}</span>
                      <span className="flex-1 text-ink-2">{r.label}</span>
                      <ArrowRight className="size-3.5 text-ink-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_360px]">
            <Card title="Latest orders" actions={<Link href="/admin/orders" className="text-sm font-semibold text-brand hover:underline">All orders</Link>} bodyClass="p-0">
              <div className={tbl.wrap}>
                <table className={tbl.table}>
                  <thead className={tbl.thead}>
                    <tr><th className={tbl.th}>Order</th><th className={tbl.th}>Customer</th><th className={tbl.th}>Payment</th><th className={tbl.th}>Status</th><th className={`${tbl.th} text-right`}>Total</th></tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 6).map((o) => {
                      const s = statusLabel(o);
                      return (
                        <tr key={o.id} className={tbl.tr}>
                          <td className={tbl.td}><Link href={`/admin/orders/${o.id}`} className="font-semibold text-brand hover:underline">{o.number}</Link></td>
                          <td className={tbl.td}>{o.address.name}<span className="block text-xs text-ink-3">{o.address.city}</span></td>
                          <td className={tbl.td}>{o.payment.method.toUpperCase()}</td>
                          <td className={tbl.td}><Badge tone={s.tone}>{s.label}</Badge></td>
                          <td className={`${tbl.td} text-right font-semibold`}>{inr(o.totals.total)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card title="Top sellers · this browser">
              {top.length ? (
                <ol className="space-y-3 text-sm">
                  {top.map(([slug, t], i) => (
                    <li key={slug} className="flex items-center gap-3">
                      <span className="nums grid size-6 place-items-center rounded bg-sunken text-xs font-bold">{i + 1}</span>
                      <span className="min-w-0 flex-1"><span className="line-clamp-1 font-semibold">{t.name}</span><span className="nums text-xs text-ink-3">{t.qty} sold</span></span>
                      <span className="nums font-semibold">{inr(t.revenue)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-ink-3">No paid orders yet.</p>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
