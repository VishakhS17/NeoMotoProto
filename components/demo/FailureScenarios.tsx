"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { CheckCircle2, ChevronRight, FlaskConical, Play, RotateCcw } from "lucide-react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { useShop } from "@/components/providers/ShopProvider";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/format";
import type { CommerceConfig } from "@/lib/commerce-types";
import { createDemoOrder } from "@/lib/demo-orders";
import { stockOverrideStore } from "@/lib/demo-stores";
import { addEvent, mailOrderConfirmation, mailRefund, money, recordPayment, settleDue, updateOrder, TRACK_STAGES } from "@/lib/orders";

type Who = "Shopper" | "Shopper B" | "Store" | "Gateway" | "Courier" | "Email" | "Admin";
type Step = { who: Who; text: string; tone?: "ok" | "warn" | "bad" };
type Result = { steps: Step[]; outcome: string; links: { label: string; href: string }[] };
type Ctx = { config: CommerceConfig; addToCart: ReturnType<typeof useShop>["addToCart"]; cartEmpty: boolean };

type Scenario = { id: string; title: string; problem: string; run: (c: Ctx) => Result };

const ago = (h: number) => new Date(Date.now() - h * 3600000).toISOString();

const SCENARIOS: Scenario[] = [
  {
    id: "payment-fails",
    title: "Payment fails",
    problem: "The bank declines a UPI payment.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "neo-mx-exhaust-ktm" }], method: "upi" });
      recordPayment(o.id, "fail");
      return {
        steps: [
          { who: "Shopper", text: `Places ${o.number} and pays ${money(o, o.totals.total)} by UPI.` },
          { who: "Gateway", text: "Bank declines the collect request. Nothing is charged.", tone: "bad" },
          { who: "Store", text: "Order kept as Payment failed; the parts stay held for 15 minutes." },
          { who: "Email", text: "“Payment didn't go through” email with a Retry link." },
          { who: "Shopper", text: "Retries on the gateway, or switches to COD if the order allows it.", tone: "ok" },
        ],
        outcome: "No lost order and no double charge: each retry has its own payment reference.",
        links: [{ label: `Open ${o.number} and retry`, href: `/orders/${o.id}` }, { label: "See the email", href: "/demo/outbox" }],
      };
    },
  },
  {
    id: "tab-closed",
    title: "Tab closed after paying",
    problem: "The shopper pays, then closes the tab before returning to the store.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "asmax-f1-pro-intercom" }], method: "card" });
      recordPayment(o.id, "closed");
      return {
        steps: [
          { who: "Shopper", text: `Pays ${money(o, o.totals.total)} by card for ${o.number}.` },
          { who: "Gateway", text: "Captures the money. The browser never comes back to the store.", tone: "warn" },
          { who: "Store", text: "Order shows Confirming payment; nothing is lost." },
          { who: "Gateway", text: "Webhook arrives about 8 seconds later with the payment ID." },
          { who: "Store", text: "Order confirmed from the webhook and the confirmation email is sent.", tone: "ok" },
        ],
        outcome: "The webhook, not the browser redirect, is the source of truth. Open the order and watch it confirm itself.",
        links: [{ label: `Watch ${o.number} confirm`, href: `/orders/${o.id}` }],
      };
    },
  },
  {
    id: "duplicate-webhook",
    title: "Duplicate or late webhook",
    problem: "The gateway sends the same success webhook twice, and a stale one arrives late.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "neomoto-radar-mirrors" }], method: "upi" });
      recordPayment(o.id, "success", { source: "redirect" });
      recordPayment(o.id, "success", { source: "webhook" });
      recordPayment(o.id, "success", { source: "late webhook (retry #3)" });
      return {
        steps: [
          { who: "Gateway", text: "Redirect: payment captured. Order confirmed once.", tone: "ok" },
          { who: "Gateway", text: "Webhook with the same payment ID arrives." },
          { who: "Store", text: "Already paid: event logged and ignored. No second email, no double stock deduction.", tone: "warn" },
          { who: "Gateway", text: "A late retry of the webhook arrives 3 minutes later." },
          { who: "Store", text: "Ignored again. The order activity log shows all three events.", tone: "ok" },
        ],
        outcome: "Payment handling is idempotent: the first confirmation wins and repeats are harmless.",
        links: [{ label: `See the activity log on ${o.number}`, href: `/orders/${o.id}` }],
      };
    },
  },
  {
    id: "amount-mismatch",
    title: "Amount mismatch",
    problem: "The gateway reports less money than the order total.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "neomoto-1390-headlight-duke" }], method: "card" });
      recordPayment(o.id, "success", { amountInr: o.totals.total - 500, source: "webhook" });
      return {
        steps: [
          { who: "Gateway", text: `Webhook says ${money(o, o.totals.total - 500)} captured for ${o.number}.` },
          { who: "Store", text: `Order total is ${money(o, o.totals.total)}. The amounts don't match.`, tone: "bad" },
          { who: "Store", text: "Order put On hold: not shipped and no confirmation email." },
          { who: "Admin", text: "Alert in the orders list to call the shopper and settle or refund the difference.", tone: "warn" },
        ],
        outcome: "Money and orders never drift apart silently: a person reviews every mismatch.",
        links: [{ label: `Open ${o.number}`, href: `/orders/${o.id}` }],
      };
    },
  },
  {
    id: "last-item",
    title: "Last item bought by two shoppers",
    problem: "Two shoppers check out the last KTM Clear Clutch Cover Kit at the same time.",
    run: ({ config, addToCart }) => {
      const slug = "ktm-clear-clutch-cover-kit";
      const m = config.products[slug];
      const a = createDemoOrder(config, { items: [{ slug }], method: "card", name: "Shopper A" });
      recordPayment(a.id, "success", { source: "redirect" });
      if (m) addToCart({ slug, name: m.name, brandName: m.brandName, image: m.image, price: m.price, salePrice: m.salePrice, maxPerOrder: m.maxPerOrder, stock: 1 }, 1);
      stockOverrideStore.set((o) => ({ ...o, [slug]: 0 }));
      return {
        steps: [
          { who: "Shopper", text: "Shopper A and you both have the last unit in the cart." },
          { who: "Store", text: `A places ${a.number} first: the unit is reserved the moment the order is created.` },
          { who: "Gateway", text: "A pays. Stock is now 0.", tone: "ok" },
          { who: "Shopper B", text: "You reach checkout. The cart flags the kit as sold out before any payment.", tone: "bad" },
          { who: "Store", text: "You can't pay for stock that's gone, so there's nothing to refund. If A's payment had failed, the unit would return after the 15-minute hold." },
        ],
        outcome: "We put the kit in your cart as Shopper B. Open checkout to see what you'd see.",
        links: [{ label: "Go to checkout as Shopper B", href: "/checkout" }, { label: `Shopper A's order ${a.number}`, href: `/orders/${a.id}` }],
      };
    },
  },
  {
    id: "sold-out-checkout",
    title: "Sold out during checkout",
    problem: "Stock runs out while the shopper is filling in the checkout form.",
    run: ({ config, addToCart, cartEmpty }) => {
      const m = config.products["neomoto-universal-headlight-visor"];
      if (cartEmpty && m) addToCart({ slug: m.slug, name: m.name, brandName: m.brandName, image: m.image, price: m.price, salePrice: m.salePrice, maxPerOrder: m.maxPerOrder, stock: m.stock }, 1);
      return {
        steps: [
          { who: "Shopper", text: "Fills in contact, address and delivery." },
          { who: "Store", text: "Meanwhile the last unit sells in the workshop or to another shopper." },
          { who: "Shopper", text: "Presses Pay. The store re-checks stock before creating the order.", tone: "warn" },
          { who: "Store", text: "A dialog explains what sold out and offers to update the cart and continue. Nothing is charged.", tone: "ok" },
        ],
        outcome: "Try it: open checkout, go to the payment step, open Demo controls and make the item sell out, then press Pay.",
        links: [{ label: "Open checkout", href: "/checkout" }],
      };
    },
  },
  {
    id: "stock-released",
    title: "Unpaid stock released",
    problem: "A shopper starts paying but never finishes.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "neo-xplore-handlebar" }], method: "netbanking" });
      updateOrder(o.id, (x) => ({ ...x, holdUntil: new Date(Date.now() - 1000).toISOString(), createdAt: ago(0.3) }));
      settleDue();
      return {
        steps: [
          { who: "Shopper", text: `Creates ${o.number} and opens netbanking.` },
          { who: "Store", text: "Holds the stock for 15 minutes so nobody else can buy it mid-payment." },
          { who: "Shopper", text: "Gets distracted. No payment arrives.", tone: "warn" },
          { who: "Store", text: "Hold expires: order cancelled and stock released for other shoppers.", tone: "ok" },
          { who: "Shopper", text: "Can add the same items back to the cart in one click." },
        ],
        outcome: "Held stock never gets stuck; abandoned payments free it automatically.",
        links: [{ label: `Open ${o.number}`, href: `/orders/${o.id}` }],
      };
    },
  },
  {
    id: "cod-cancelled",
    title: "COD order cancelled",
    problem: "A COD order can't be confirmed with the customer.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "ryan-handguard" }], method: "cod", status: "cod_confirmed", stage: 1 });
      updateOrder(o.id, (x) =>
        addEvent(
          addEvent({ ...x, status: "cancelled" }, { who: "admin", text: "Confirmation call: no answer after 3 attempts over 24 hours.", tone: "warn" }),
          { who: "store", text: "COD order cancelled by support. Stock returned. Customer emailed.", tone: "warn" },
        ),
      );
      return {
        steps: [
          { who: "Shopper", text: `Places COD order ${o.number} for ${money(o, o.totals.total)}.` },
          { who: "Admin", text: "Support calls to confirm before dispatch (COD over ₹5,000)." },
          { who: "Admin", text: "No answer after 3 attempts in 24 hours.", tone: "warn" },
          { who: "Store", text: "Order cancelled, stock returned, cancellation email sent. No courier cost wasted.", tone: "ok" },
        ],
        outcome: "Unconfirmed COD orders don't ship, which keeps return-to-origin costs down.",
        links: [{ label: `Open ${o.number}`, href: `/orders/${o.id}` }],
      };
    },
  },
  {
    id: "courier-fails",
    title: "Courier booking fails",
    problem: "The chosen courier's booking API rejects the shipment.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "hogo-racing-muffler" }], method: "upi", status: "paid", stage: 2 });
      const fallback = config.carriers.find((c) => c.id === "roadrunner");
      updateOrder(o.id, (x) =>
        addEvent(
          addEvent(
            { ...x, shipping: { ...x.shipping, carrierId: "roadrunner", carrierName: fallback?.name ?? "RoadRunner Surface" }, fulfilment: { ...x.fulfilment, stage: 3, stageTimes: x.fulfilment.stageTimes.map((t, i) => (i <= 3 ? t ?? new Date().toISOString() : t)), awb: `ROA${Math.floor(1e9 + Math.random() * 9e9)}`, courierNote: "Booked with RoadRunner after SwiftShip rejected the booking. Delivery may take a day longer." } },
            { who: "courier", text: "SwiftShip booking failed: 'pickup slot unavailable' (HTTP 503).", tone: "bad" },
          ),
          { who: "store", text: "Auto-fallback to RoadRunner Surface. AWB assigned. Ops alerted; shipping charge unchanged for the shopper.", tone: "ok" },
        ),
      );
      return {
        steps: [
          { who: "Store", text: `${o.number} is packed and pushed to SwiftShip Express.` },
          { who: "Courier", text: "Booking rejected: pickup slot unavailable.", tone: "bad" },
          { who: "Store", text: "Retries once, then books the next courier from the comparison (RoadRunner Surface)." },
          { who: "Admin", text: "Gets an alert; can override the courier or add tracking by hand.", tone: "warn" },
          { who: "Email", text: "Shopper gets the shipping email with the new courier and AWB.", tone: "ok" },
        ],
        outcome: "One courier outage doesn't stop dispatch.",
        links: [{ label: `Open ${o.number}`, href: `/orders/${o.id}` }],
      };
    },
  },
  {
    id: "tracking-fails",
    title: "Tracking refresh fails",
    problem: "The courier's tracking API is down when the shopper checks.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "asmax-t10-tyre-inflator" }], method: "upi", status: "paid", stage: 3, daysAgo: 2 });
      updateOrder(o.id, (x) => ({ ...x, fulfilment: { ...x.fulfilment, trackingFails: true, lastRefreshed: ago(2) } }));
      return {
        steps: [
          { who: "Shopper", text: `Opens ${o.number} and presses Refresh on tracking.` },
          { who: "Courier", text: "Tracking API times out.", tone: "bad" },
          { who: "Store", text: "Shows the last known status with its time, and a calm note. No error page.", tone: "ok" },
          { who: "Store", text: "Background job retries every 30 minutes." },
        ],
        outcome: "Open the order and press Refresh to see the failure state.",
        links: [{ label: `Open ${o.number}`, href: `/orders/${o.id}` }],
      };
    },
  },
  {
    id: "email-fails",
    title: "Email fails",
    problem: "The mail provider times out when sending an order confirmation.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "ktm-cnc-tank-cap" }], method: "upi", status: "paid", stage: 1 });
      mailOrderConfirmation(o, "failed");
      updateOrder(o.id, (x) => addEvent(x, { who: "email", text: "Order confirmation failed to send (provider timeout). Queued for retry.", tone: "warn" }));
      return {
        steps: [
          { who: "Store", text: `${o.number} is paid and confirmed.` },
          { who: "Email", text: "Mail provider times out.", tone: "bad" },
          { who: "Store", text: "The order is unaffected. The email goes to a retry queue (5 min, then 30 min, then 2 h)." },
          { who: "Admin", text: "Can resend from the order. The shopper still sees the confirmation page.", tone: "ok" },
        ],
        outcome: "The failed email is in the outbox, marked Failed, with a Retry button.",
        links: [{ label: "Open the outbox", href: "/demo/outbox" }],
      };
    },
  },
  {
    id: "refund-manual",
    title: "Refund done manually",
    problem: "A delivered part arrived damaged and no replacement is in stock.",
    run: ({ config }) => {
      const o = createDemoOrder(config, { items: [{ slug: "neomoto-adventure-foldable-escape-mirror" }], method: "card", status: "paid", stage: 5, daysAgo: 4 });
      const ref = `rfnd_${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
      updateOrder(o.id, (x) =>
        addEvent(
          { ...x, status: "refunded", payment: { ...x.payment, status: "refunded" }, refund: { amountInr: x.totals.total, ref, at: new Date().toISOString(), manual: true, note: "Damaged in transit; replacement out of stock." } },
          { who: "admin", text: `Refund of ${money(x, x.totals.total)} issued in the gateway dashboard by Ops; reference ${ref} recorded on the order.`, tone: "ok" },
        ),
      );
      mailRefund(o, o.totals.total, ref);
      return {
        steps: [
          { who: "Shopper", text: "Messages support on WhatsApp with photos within 7 days." },
          { who: "Admin", text: "Approves. Replacement is out of stock, so a refund is agreed." },
          { who: "Admin", text: "Issues the refund in the payment gateway's own dashboard (no automated refunds in this build)." },
          { who: "Store", text: `Ops records the reference ${ref} on the order; status becomes Refunded.`, tone: "ok" },
          { who: "Email", text: "Refund email sent with the reference.", tone: "ok" },
        ],
        outcome: "Refunds stay a deliberate human step, with a clear audit trail.",
        links: [{ label: `Open ${o.number}`, href: `/orders/${o.id}` }, { label: "See the email", href: "/demo/outbox" }],
      };
    },
  },
];

const WHO_TONE: Record<Who, string> = {
  Shopper: "bg-brand-tint text-brand-strong",
  "Shopper B": "bg-brand-tint text-brand-strong",
  Store: "bg-ink text-white",
  Gateway: "bg-info-tint text-info",
  Courier: "bg-warning-tint text-warning",
  Email: "bg-success-tint text-success",
  Admin: "bg-sunken text-ink-2",
};

/** C4: button-driven simulations of what goes wrong in real commerce, and how the store handles it. */
export function FailureScenarios() {
  const config = useCommerce();
  const { addToCart, cart } = useShop();
  const [runs, setRuns] = useState<Record<string, { result: Result; shown: number }>>({});
  const timers = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  const run = (s: Scenario) => {
    clearInterval(timers.current[s.id]);
    const result = s.run({ config, addToCart, cartEmpty: cart.length === 0 });
    setRuns((r) => ({ ...r, [s.id]: { result, shown: 1 } }));
    timers.current[s.id] = setInterval(() => {
      setRuns((r) => {
        const cur = r[s.id];
        if (!cur) return r;
        if (cur.shown >= cur.result.steps.length + 1) {
          clearInterval(timers.current[s.id]);
          return r;
        }
        return { ...r, [s.id]: { ...cur, shown: cur.shown + 1 } };
      });
    }, 450);
  };
  const reset = (id: string) => {
    clearInterval(timers.current[id]);
    setRuns((r) => {
      const n = { ...r };
      delete n[id];
      return n;
    });
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-5 md:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Demo" }, { label: "Failure scenarios" }]} />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="eyebrow">C4 · Demo</p>
          <h1 className="mt-1 text-[1.875rem] font-bold md:text-[2.5rem]">When things go wrong</h1>
          <p className="mt-2 text-ink-2">
            Twelve real-world failures, each run with one button. Scenarios create demo orders in this browser so you can open them and see
            what the shopper sees. Gateway, courier and email events are simulated.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => SCENARIOS.forEach(run)} data-testid="run-all"><Play className="size-4" /> Run all</Button>
          <Button size="sm" variant="ghost" onClick={() => { stockOverrideStore.set({}); Object.keys(runs).forEach(reset); }}><RotateCcw className="size-4" /> Reset demo stock</Button>
        </div>
      </div>

      <ol className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {SCENARIOS.map((s, i) => {
          const r = runs[s.id];
          const done = r && r.shown > r.result.steps.length;
          return (
            <li key={s.id} className={cn("flex flex-col rounded-lg border bg-surface p-5", done ? "border-success/40" : "border-line")} data-testid={`scenario-${s.id}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="nums condensed text-xs font-bold uppercase tracking-wider text-ink-3">Scenario {String(i + 1).padStart(2, "0")}</p>
                  <h2 className="mt-0.5 font-sans text-lg font-semibold">{s.title}</h2>
                </div>
                {done ? <Badge tone="success"><CheckCircle2 className="size-3" />Handled</Badge> : <FlaskConical className="size-5 text-ink-3" />}
              </div>
              <p className="mt-1 text-sm text-ink-2">{s.problem}</p>

              {r ? (
                <>
                  <ol className="mt-4 space-y-2" aria-live="polite">
                    {r.result.steps.slice(0, r.shown).map((st, j) => (
                      <li key={j} className="flex animate-toast-in gap-2 text-sm">
                        <span className={cn("condensed h-fit shrink-0 rounded px-1.5 py-0.5 text-[0.6875rem] font-bold uppercase", WHO_TONE[st.who])}>{st.who}</span>
                        <span className={cn(st.tone === "bad" ? "text-danger" : st.tone === "ok" ? "text-success" : "text-ink-2")}>{st.text}</span>
                      </li>
                    ))}
                  </ol>
                  {done && (
                    <div className="mt-4 rounded-md bg-sunken p-3 text-sm" data-testid={`outcome-${s.id}`}>
                      <p className="font-semibold text-ink">{r.result.outcome}</p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                        {r.result.links.map((l) => (
                          <Link key={l.href + l.label} href={l.href} className="inline-flex items-center gap-0.5 font-semibold text-brand hover:underline">{l.label}<ChevronRight className="size-4" /></Link>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="mt-auto flex gap-2 pt-4">
                    <Button size="sm" variant="ghost" onClick={() => run(s)}><RotateCcw className="size-4" /> Run again</Button>
                    <Button size="sm" variant="ghost" onClick={() => reset(s.id)}>Clear</Button>
                  </div>
                </>
              ) : (
                <div className="mt-auto pt-4">
                  <Button size="sm" onClick={() => run(s)} data-testid={`run-${s.id}`}><Play className="size-4" /> Run simulation</Button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-8 text-sm text-ink-3">
        Also see: the four gateway outcomes on any online payment, and the <Link href="/demo/outbox" className="font-semibold text-brand underline">email outbox</Link>. Stages tracked: {TRACK_STAGES.join(" → ")}.
      </p>
    </div>
  );
}
