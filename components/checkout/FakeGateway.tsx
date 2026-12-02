"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Building2, CheckCircle2, Clock, CreditCard, Loader2, Lock, ShieldCheck, Smartphone, XCircle, XSquare } from "lucide-react";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { cn } from "@/lib/format";
import { METHOD_LABEL, holdLeftMs, isPayable, money, ordersStore, recordPayment, settleDue, updateOrder, type PaymentMethod } from "@/lib/orders";

/** Ticks every second (for hold countdowns and due webhooks). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

export const mmss = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

type Outcome = "success" | "fail" | "pending" | "closed";

const OUTCOMES: { id: Outcome; title: string; sub: string; icon: React.ComponentType<{ className?: string }>; cls: string }[] = [
  { id: "success", title: "Success", sub: "Bank approves the payment", icon: CheckCircle2, cls: "border-[#1e7a4c]/40 text-[#1e7a4c] hover:bg-[#e7f4ec]" },
  { id: "fail", title: "Fail", sub: "Bank declines; nothing is charged", icon: XCircle, cls: "border-[#b42318]/40 text-[#b42318] hover:bg-[#fbe9e7]" },
  { id: "pending", title: "Pending", sub: "Bank is slow to confirm", icon: Clock, cls: "border-[#9a5800]/40 text-[#9a5800] hover:bg-[#fbf0dc]" },
  { id: "closed", title: "Closed tab", sub: "Pay, then close the tab before returning", icon: XSquare, cls: "border-[#1d5fa8]/40 text-[#1d5fa8] hover:bg-[#e5eef8]" },
];

/**
 * C2 simulated payment gateway ("DemoPay", test mode). Deliberately styled as a third-party page so the
 * hand-off is clear. Four outcomes: Success, Fail, Pending and Closed tab. No real money moves.
 */
export function FakeGateway({ id }: { id: string }) {
  const hydrated = useHydrated();
  const router = useRouter();
  const orders = ordersStore.useValue();
  const now = useNow();
  const [busy, setBusy] = useState<Outcome | null>(null);
  const order = orders.find((o) => o.id === id) ?? null;
  const [tab, setTab] = useState<PaymentMethod | null>(null);

  useEffect(() => {
    settleDue(now);
  }, [now]);

  if (!hydrated) return <Frame><div className="flex h-64 items-center justify-center"><Loader2 className="size-6 animate-spin text-[#1d5fa8]" /></div></Frame>;
  if (!order)
    return (
      <Frame>
        <p className="font-semibold">Payment session not found</p>
        <p className="mt-1 text-sm text-[#55606e]">This demo order isn&apos;t in this browser.</p>
        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-[#1d5fa8] underline">Back to Neomoto</Link>
      </Frame>
    );
  if (!isPayable(order))
    return (
      <Frame>
        <p className="font-semibold">{order.status === "cancelled" ? "This payment session expired" : "Nothing to pay for this order"}</p>
        <p className="mt-1 text-sm text-[#55606e]">{order.status === "cancelled" ? "The 15-minute stock hold ended, so Neomoto released the items." : `Order ${order.number} is already ${order.status.replace(/_/g, " ")}.`}</p>
        <Link href={`/orders/${order.id}`} className="mt-4 inline-block text-sm font-semibold text-[#1d5fa8] underline">Return to Neomoto</Link>
      </Frame>
    );

  const domesticOnline = ["upi", "card", "netbanking"].includes(order.payment.method);
  const active: PaymentMethod = domesticOnline ? (tab ?? order.payment.method) : order.payment.method;
  const left = holdLeftMs(order, now);
  const attempt = order.payment.attempts.length + 1;

  const go = (o: Outcome) => {
    setBusy(o);
    if (domesticOnline && active !== order.payment.method) updateOrder(order.id, (x) => ({ ...x, payment: { ...x.payment, method: active } }));
    setTimeout(() => {
      recordPayment(order.id, o, { source: "redirect" });
      router.push(o === "closed" ? `/pay/closed?order=${order.id}` : `/checkout/confirmation/${order.id}`);
    }, 1100);
  };

  return (
    <Frame>
      <div className="flex items-start justify-between gap-3 border-b border-[#dde3ea] pb-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-[#55606e]">Paying</p>
          <p className="text-lg font-semibold">Neomoto</p>
          <p className="text-xs text-[#55606e]">Order {order.number} · attempt {attempt}</p>
        </div>
        <div className="text-right">
          <p className="nums text-2xl font-bold" data-testid="gw-amount">{money(order, order.totals.total)}</p>
          {left > 0 && <p className="nums text-xs text-[#9a5800]">Items held for {mmss(left)}</p>}
        </div>
      </div>

      {domesticOnline ? (
        <div className="mt-4">
          <div role="tablist" aria-label="Pay with" className="grid grid-cols-3 gap-1 rounded-lg bg-[#eef1f5] p-1">
            {(["upi", "card", "netbanking"] as const).map((m) => {
              const I = m === "upi" ? Smartphone : m === "card" ? CreditCard : Building2;
              return (
                <button key={m} role="tab" aria-selected={active === m} type="button" onClick={() => setTab(m)} className={cn("flex items-center justify-center gap-1.5 rounded-md py-2 text-sm font-semibold", active === m ? "bg-white text-[#14202e] shadow-sm" : "text-[#55606e] hover:text-[#14202e]")}>
                  <I className="size-4" /> {m === "upi" ? "UPI" : m === "card" ? "Card" : "Netbanking"}
                </button>
              );
            })}
          </div>
          <div className="mt-3 rounded-lg border border-[#dde3ea] p-3 text-sm text-[#55606e]">
            {active === "upi" && <p>UPI ID <span className="ml-1 rounded bg-[#eef1f5] px-2 py-1 font-mono text-[#14202e]">rider@demoupi</span> · a collect request would go to your UPI app.</p>}
            {active === "card" && <p>Test card <span className="ml-1 rounded bg-[#eef1f5] px-2 py-1 font-mono text-[#14202e]">4111 •••• •••• 1111</span> · 12/30 · OTP step skipped in test mode.</p>}
            {active === "netbanking" && <p>Bank <span className="ml-1 rounded bg-[#eef1f5] px-2 py-1 font-semibold text-[#14202e]">Demo Bank of India</span> · you would log in on the bank&apos;s page.</p>}
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-[#dde3ea] p-3 text-sm">
          <p className="font-semibold">{METHOD_LABEL[order.payment.method]}</p>
          <p className="nums mt-0.5 text-[#55606e]">
            {order.payment.emi
              ? `${order.payment.emi.bank} · ${money(order, order.payment.emi.monthly)}/month × ${order.payment.emi.tenure}${order.payment.emi.noCost ? " · no-cost EMI" : ""}`
              : order.payment.method === "intl_card"
                ? `Test card 4111 •••• 1111 · charged in ${order.currency.code}`
                : order.payment.detail}
          </p>
        </div>
      )}

      <div className="mt-5 rounded-lg border-2 border-dashed border-[#1d5fa8]/40 bg-[#f5f8fc] p-4">
        <p className="text-sm font-semibold text-[#1d5fa8]">Test mode · choose what the bank does</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {OUTCOMES.map((o) => {
            const I = o.icon;
            return (
              <button key={o.id} type="button" disabled={!!busy} onClick={() => go(o.id)} data-testid={`gw-${o.id}`} className={cn("flex items-start gap-2.5 rounded-lg border bg-white p-3 text-left transition-colors disabled:opacity-50", o.cls)}>
                {busy === o.id ? <Loader2 className="mt-0.5 size-5 shrink-0 animate-spin" /> : <I className="mt-0.5 size-5 shrink-0" />}
                <span>
                  <span className="block font-semibold">{o.title}</span>
                  <span className="block text-xs text-[#55606e]">{o.sub}</span>
                </span>
              </button>
            );
          })}
        </div>
        {busy && <p className="mt-3 text-center text-sm text-[#55606e]" role="status">Processing with the bank…</p>}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 text-xs text-[#55606e]">
        <span className="inline-flex items-center gap-1"><ShieldCheck className="size-3.5" /> Simulated gateway. No card data is collected.</span>
        <Link href={`/orders/${order.id}`} className="font-semibold text-[#1d5fa8] underline">Cancel and return</Link>
      </div>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 py-8 text-[#14202e] md:py-14">
      <div className="mb-4 flex items-center justify-between">
        <p className="flex items-center gap-2 text-lg font-bold tracking-tight"><span className="grid size-7 place-items-center rounded-md bg-[#1d5fa8] text-sm text-white">D</span>DemoPay</p>
        <span className="rounded-full bg-[#fbf0dc] px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-[#9a5800]">Test mode</span>
      </div>
      <div className="rounded-xl border border-[#dde3ea] bg-white p-5 shadow-[0_12px_32px_-12px_rgba(20,32,46,0.18)]">{children}</div>
      <p className="mt-4 flex items-center justify-center gap-1 text-xs text-[#55606e]"><Lock className="size-3" /> Mock payment page for the Neomoto prototype</p>
    </div>
  );
}

/** Shown after the "Closed tab" outcome: the shopper paid but never came back. The webhook confirms the order. */
export function TabClosed({ id }: { id: string }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center text-[#14202e]">
      <XSquare className="mx-auto size-10 text-[#55606e]" />
      <h1 className="mt-4 font-sans text-xl font-bold">The tab is closed (simulated)</h1>
      <p className="mt-2 text-sm text-[#55606e]">
        The bank took the money, but the browser never returned to Neomoto. In a real store the gateway sends a webhook a few
        seconds later, and the order is confirmed without the shopper doing anything.
      </p>
      <Link href={`/orders/${id}`} className="mt-6 inline-flex h-11 items-center rounded-md bg-[#1d5fa8] px-5 text-sm font-semibold text-white hover:brightness-95" data-testid="reopen-store">
        Reopen Neomoto and check the order
      </Link>
    </div>
  );
}
