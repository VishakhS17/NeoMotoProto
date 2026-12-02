"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, FastForward, FileText, PackageSearch, RefreshCw, Undo2 } from "lucide-react";
import { useCommerce, useHydrated } from "@/components/providers/CommerceProvider";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button, buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { WhatsAppIcon } from "@/components/layout/WhatsAppFloat";
import { useNow } from "@/components/checkout/FakeGateway";
import { GuestPasswordSetup } from "@/components/account/GuestPasswordSetup";
import { useSession } from "@/lib/auth";
import { waLink } from "@/lib/whatsapp";
import { TRACK_STAGES, advanceShipment, money, ordersStore, settleDue, updateOrder, type Order } from "@/lib/orders";
import { EventLog, OrderFacts, OrderItems, OrderTotals, StatusBadge, TrackingTimeline } from "./OrderParts";
import { PaymentStatePanel } from "./PaymentStatePanel";

export function OrderNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <EmptyState
        icon={<PackageSearch />}
        title="We couldn't find that order"
        body="Demo orders live in the browser where they were placed. Look it up by order number, or place a new order to try the flow."
        action={<Link href="/track" className={buttonClass("primary", "md")}>Track an order</Link>}
      />
    </div>
  );
}

const fmtTime = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** C3 order detail: status, tracking timeline (with refresh and its failure state), items, totals, invoice and retry payment. */
export function OrderDetail({ id }: { id: string }) {
  const hydrated = useHydrated();
  const orders = ordersStore.useValue();
  const now = useNow();
  const { account } = useSession();
  useEffect(() => settleDue(now), [now]);
  const o = orders.find((x) => x.id === id || x.number.toLowerCase() === id.toLowerCase());

  if (!hydrated) return <div className="mx-auto max-w-[1320px] space-y-4 px-4 py-8"><Skeleton className="h-20" /><Skeleton className="h-80" /></div>;
  if (!o) return <OrderNotFound />;
  const live = o.status === "paid" || o.status === "cod_confirmed";

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-5 md:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, account ? { label: "Orders", href: "/account/orders" } : { label: "Track order", href: "/track" }, { label: o.number }]} />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex flex-wrap items-center gap-3 text-[1.75rem] font-bold md:text-[2.25rem]">Order {o.number} <StatusBadge order={o} /></h1>
          <p className="nums mt-1 text-sm text-ink-3">Placed {fmtTime(o.createdAt)} · {(() => { const n = o.lines.reduce((a, l) => a + l.qty, 0); return `${n} ${n === 1 ? "item" : "items"}`; })()} · {money(o, o.totals.total)}{o.demo && " · created by a demo scenario"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/invoice/${o.id}`} className={buttonClass("secondary", "sm")} data-testid="invoice-link"><FileText className="size-4" /> Invoice</Link>
          <HelpLink order={o} />
        </div>
      </div>

      <div className="mt-5"><PaymentStatePanel order={o} now={now} /></div>
      {o.refund && (
        <div className="mt-5 flex items-start gap-3 rounded-lg border border-info/30 bg-info-tint/60 p-4 text-sm" data-testid="refund-note">
          <Undo2 className="mt-0.5 size-5 shrink-0 text-info" />
          <p><b>Refunded {money(o, o.refund.amountInr)}</b> on {fmtTime(o.refund.at)} · reference {o.refund.ref}{o.refund.manual ? " · processed manually by the Neomoto team" : ""}. {o.refund.note}</p>
        </div>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-lg border border-line bg-surface p-5" aria-labelledby="trk">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="trk" className="font-sans text-base font-semibold">Tracking</h2>
              {live && <TrackingControls order={o} />}
            </div>
            {!live && <p className="mt-2 text-sm text-ink-3">Tracking starts once the order is confirmed.</p>}
            <div className="mt-4"><TrackingTimeline order={o} /></div>
          </section>
          <section className="rounded-lg border border-line bg-surface p-5" aria-label="Items">
            <h2 className="font-sans text-base font-semibold">Items</h2>
            <OrderItems order={o} />
          </section>
          <section className="rounded-lg border border-line bg-surface p-5" aria-label="Delivery and payment">
            <OrderFacts order={o} />
          </section>
        </div>
        <aside className="space-y-6 lg:sticky lg:top-24">
          <section className="rounded-lg border border-line bg-surface p-5" aria-label="Totals">
            <h2 className="mb-3 font-sans text-base font-semibold">Payment summary</h2>
            <OrderTotals order={o} />
          </section>
          {o.guest && (!account || account.email === o.email) && live && <GuestPasswordSetup email={o.email} name={o.address.name} compact />}
          <details className="rounded-lg border border-line bg-surface p-5">
            <summary className="flex cursor-pointer items-center justify-between font-semibold">Order activity <Badge tone="demo">Demo log</Badge></summary>
            <div className="mt-3"><EventLog order={o} /></div>
          </details>
        </aside>
      </div>
    </div>
  );
}

function HelpLink({ order }: { order: Order }) {
  const config = useCommerce();
  return (
    <a href={waLink(config.whatsappNumber, `Hi Neomoto, I need help with order ${order.number}.`)} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "sm", "text-whatsapp")}>
      <WhatsAppIcon className="size-4" /> Help
    </a>
  );
}

/** Refresh tracking (with the C4 failure state) and a demo button to move the parcel along. */
function TrackingControls({ order: o }: { order: Order }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const refresh = () => {
    setBusy(true);
    setError(null);
    setTimeout(() => {
      setBusy(false);
      if (o.fulfilment.trackingFails) {
        setError(`Couldn't reach ${o.shipping.carrierName} just now. Showing the last known status${o.fulfilment.lastRefreshed ? ` from ${fmtTime(o.fulfilment.lastRefreshed)}` : ""}. We retry automatically every 30 minutes.`);
      } else {
        updateOrder(o.id, (x) => ({ ...x, fulfilment: { ...x.fulfilment, lastRefreshed: new Date().toISOString() } }));
      }
    }, 900);
  };
  const last = o.fulfilment.stage >= TRACK_STAGES.length - 1;
  return (
    <div className="w-full sm:w-auto">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="ghost" loading={busy} onClick={refresh} data-testid="refresh-tracking">{!busy && <RefreshCw className="size-4" />} Refresh</Button>
        {!last && <Button size="sm" variant="secondary" onClick={() => advanceShipment(o.id)} data-testid="advance-shipment"><FastForward className="size-4" /> Next step (demo)</Button>}
      </div>
      {o.fulfilment.lastRefreshed && !error && <p className="nums mt-1 text-xs text-ink-3">Updated {fmtTime(o.fulfilment.lastRefreshed)}</p>}
      {error && <p className="mt-2 flex max-w-md items-start gap-1.5 rounded-md bg-warning-tint px-3 py-2 text-xs text-ink" role="alert" data-testid="tracking-error"><AlertTriangle className="mt-px size-3.5 shrink-0 text-warning" />{error}</p>}
    </div>
  );
}
