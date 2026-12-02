"use client";
import Link from "next/link";
import { useState } from "react";
import { Inbox, Mail, RotateCcw, ShoppingCart, Star, Trash2 } from "lucide-react";
import { useCommerce, useHydrated } from "@/components/providers/CommerceProvider";
import { useShop } from "@/components/providers/ShopProvider";
import { Logo } from "@/components/brand/Logo";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Button, buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatMoney } from "@/lib/format";
import { lineUnit } from "@/lib/pricing";
import { outboxStore, sendDemoMail, type OutboxMail } from "@/lib/demo-stores";
import { mailReviewRequest, ordersStore } from "@/lib/orders";

const TYPES: { id: string; label: string; match: (t: string) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "order", label: "Orders", match: (t) => ["order", "payment", "shipping", "refund"].includes(t) },
  { id: "otp", label: "OTP", match: (t) => t === "otp" },
  { id: "cart", label: "Abandoned cart", match: (t) => t === "abandoned-cart" },
  { id: "review", label: "Review requests", match: (t) => t === "review" },
  { id: "quote", label: "Quotes & trade", match: (t) => ["quote", "trade"].includes(t) },
  { id: "account", label: "Account", match: (t) => ["account", "crew-welcome"].includes(t) },
];

const TYPE_LABEL: Record<string, string> = {
  order: "Order confirmation",
  payment: "Payment",
  shipping: "Shipping",
  refund: "Refund",
  otp: "OTP",
  "abandoned-cart": "Abandoned cart",
  review: "Review request",
  quote: "Bulk quote",
  trade: "Trade account",
  account: "Account",
  "crew-welcome": "Newsletter",
};

const fmtTime = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** U2: every simulated email (order, OTP, abandoned cart, review request, quote…) with a rendered preview. */
export function Outbox() {
  const hydrated = useHydrated();
  const mails = outboxStore.useValue();
  const orders = ordersStore.useValue();
  const { cart } = useShop();
  const config = useCommerce();
  const [filter, setFilter] = useState("all");
  const [sel, setSel] = useState<string | null>(null);
  const shown = mails.filter((m) => (TYPES.find((t) => t.id === filter) ?? TYPES[0]).match(m.type));
  const current = shown.find((m) => m.id === sel) ?? shown[0] ?? null;

  const simulateAbandoned = () => {
    const lines = cart.length
      ? cart.map((l) => ({ name: l.name, price: lineUnit(l) * l.qty, qty: l.qty }))
      : [{ name: config.products["neo-mx-exhaust-ktm"]?.name ?? "Neo MX Exhaust", price: config.products["neo-mx-exhaust-ktm"]?.price ?? 19499, qty: 1 }];
    const total = lines.reduce((n, l) => n + l.price, 0);
    const id = sendDemoMail({
      type: "abandoned-cart",
      to: "rider@example.com",
      subject: "You left something in your cart",
      link: { label: "Return to my cart", href: "/cart" },
      body: `Still thinking it over? Your parts are waiting:\n\n${lines.map((l) => `• ${l.name} × ${l.qty}  ${formatMoney(l.price)}`).join("\n")}\n\nCart total ${formatMoney(total)}. Use RIDE10 for 10% off in the next 48 hours. Questions about fitment? Reply to this email or message us on WhatsApp.\n\n(Sent 1 hour after the cart was left; a second reminder goes after 24 hours.)`,
    });
    setFilter("all");
    setSel(id);
  };

  const simulateReview = () => {
    const delivered = orders.find((o) => o.fulfilment.stage >= 5) ?? orders[0];
    if (delivered) mailReviewRequest(delivered);
    else
      sendDemoMail({
        type: "review",
        to: "rider@example.com",
        subject: "How's the Neo MX Exhaust riding?",
        link: { label: "Write a review", href: "/products/neo-mx-exhaust-ktm#reviews" },
        body: "Hi Rider,\n\nYour order was delivered last week. A quick review helps other riders choose the right part.\n\n• Neo MX Exhaust for KTM\n\nIt takes a minute and you can add a photo of your build.",
      });
    setFilter("all");
    setSel(null);
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-5 md:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Demo" }, { label: "Outbox" }]} />
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">U2 · Demo</p>
          <h1 className="mt-1 text-[1.875rem] font-bold md:text-[2.5rem]">Email outbox</h1>
          <p className="mt-1 max-w-2xl text-ink-2">Every email the store would send in this browser. Nothing leaves the page: there is no mail server in the prototype.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={simulateAbandoned} data-testid="sim-abandoned"><ShoppingCart className="size-4" /> Simulate abandoned cart</Button>
          <Button size="sm" variant="secondary" onClick={simulateReview} data-testid="sim-review"><Star className="size-4" /> Simulate review request</Button>
          {mails.length > 0 && <Button size="sm" variant="ghost" onClick={() => { outboxStore.set([]); setSel(null); }}><Trash2 className="size-4" /> Clear</Button>}
        </div>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label="Email type">
        {TYPES.map((t) => {
          const n = mails.filter((m) => t.match(m.type)).length;
          return (
            <button key={t.id} role="tab" aria-selected={filter === t.id} type="button" onClick={() => { setFilter(t.id); setSel(null); }} className={cn("nums h-9 shrink-0 rounded-full border px-3.5 text-sm font-semibold", filter === t.id ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink-2 hover:border-ink")}>
              {t.label} {hydrated && <span className={filter === t.id ? "text-white/70" : "text-ink-3"}>{n}</span>}
            </button>
          );
        })}
      </div>

      {!hydrated ? (
        <Skeleton className="mt-5 h-96" />
      ) : shown.length === 0 ? (
        <EmptyState
          className="mt-5"
          icon={<Inbox />}
          title={mails.length ? "No emails of this type yet" : "The outbox is empty"}
          body="Place an order, sign up with an email OTP, request a bulk quote or use the buttons above. Emails appear here instantly."
          action={<Link href="/products" className={buttonClass("primary", "md")}>Shop and place a demo order</Link>}
        />
      ) : (
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[380px_1fr]">
          <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto rounded-lg border border-line bg-surface" aria-label="Emails">
            {shown.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => setSel(m.id)} aria-current={current?.id === m.id} data-testid="outbox-item" className={cn("w-full px-4 py-3 text-left transition-colors", current?.id === m.id ? "bg-brand-tint/50" : "hover:bg-sunken")}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="condensed text-[0.6875rem] font-bold uppercase tracking-wider text-brand">{TYPE_LABEL[m.type] ?? m.type}</span>
                    <span className="nums text-xs text-ink-3">{fmtTime(m.createdAt)}</span>
                  </span>
                  <span className="mt-0.5 line-clamp-1 block font-semibold">{m.subject}</span>
                  <span className="flex items-center gap-2 text-xs text-ink-3">
                    <span className="truncate">To {m.to}</span>
                    {m.status === "failed" && <Badge tone="danger">Failed</Badge>}
                    {m.status === "retried" && <Badge tone="warning">Sent on retry</Badge>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {current && <MailPreview mail={current} />}
        </div>
      )}
    </div>
  );
}

function MailPreview({ mail: m }: { mail: OutboxMail }) {
  const retry = () => {
    outboxStore.set((prev) => prev.map((x) => (x.id === m.id ? { ...x, status: "retried" } : x)));
  };
  return (
    <article className="overflow-hidden rounded-lg border border-line bg-surface" aria-label="Email preview" data-testid="mail-preview">
      <div className="space-y-1 border-b border-line bg-sunken px-5 py-3 text-sm">
        <p><span className="text-ink-3">From</span> Neomoto &lt;orders@neomoto.in&gt; <Badge tone="demo" className="ml-1">Mock</Badge></p>
        <p><span className="text-ink-3">To</span> {m.to}</p>
        <p className="font-semibold">{m.subject}</p>
        <p className="nums text-xs text-ink-3">{fmtTime(m.createdAt)}</p>
        {m.status === "failed" && (
          <p className="mt-2 flex flex-wrap items-center gap-2 rounded-md bg-danger-tint px-3 py-2 text-xs text-danger">
            <b>Delivery failed:</b> the mail provider timed out. It&apos;s queued for an automatic retry in 5 minutes.
            <Button size="sm" variant="secondary" className="h-7" onClick={retry}><RotateCcw className="size-3.5" /> Retry now</Button>
          </p>
        )}
      </div>
      <div className="bg-paper p-4 md:p-8">
        <div className="mx-auto max-w-[560px] overflow-hidden rounded-md border border-line bg-white">
          <div className="flex items-center justify-between border-b-4 border-brand-signal px-6 py-4">
            <Logo className="text-xl" />
            <Mail className="size-4 text-ink-3" />
          </div>
          <div className="whitespace-pre-line px-6 py-5 text-[0.9375rem] leading-relaxed text-ink">{m.body}</div>
          {m.link && (
            <div className="px-6 pb-6">
              <Link href={m.link.href} className={buttonClass("primary", "md")}>{m.link.label}</Link>
            </div>
          )}
          <p className="border-t border-line bg-sunken px-6 py-3 text-xs text-ink-3">Neomoto · Bengaluru · info@neomoto.in · You&apos;re receiving this because of activity on neomoto.in.</p>
        </div>
      </div>
    </article>
  );
}
