"use client";
import Link from "next/link";
import { useEffect } from "react";
import { CheckCircle2, FileText, Mail, PackageSearch } from "lucide-react";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { buttonClass } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useNow } from "@/components/checkout/FakeGateway";
import { GuestPasswordSetup } from "@/components/account/GuestPasswordSetup";
import { useSession } from "@/lib/auth";
import { deliveryDate } from "@/lib/shipping";
import { money, ordersStore, settleDue } from "@/lib/orders";
import { OrderFacts, OrderItems, OrderTotals } from "./OrderParts";
import { PaymentStatePanel } from "./PaymentStatePanel";
import { OrderNotFound } from "./OrderDetail";

/** C3 order confirmation (and the failed / pending / confirming states that land here from the gateway). */
export function Confirmation({ id }: { id: string }) {
  const hydrated = useHydrated();
  const orders = ordersStore.useValue();
  const now = useNow();
  const { account } = useSession();
  useEffect(() => settleDue(now), [now]);
  const o = orders.find((x) => x.id === id);

  if (!hydrated) return <div className="mx-auto max-w-3xl space-y-4 px-4 py-10"><Skeleton className="h-32" /><Skeleton className="h-64" /></div>;
  if (!o) return <OrderNotFound />;
  const ok = o.status === "paid" || o.status === "cod_confirmed";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      {ok ? (
        <div className="text-center" data-testid="confirmation-ok">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-tint text-success"><CheckCircle2 className="size-9" /></span>
          <p className="eyebrow mt-4">Order {o.number}</p>
          <h1 className="mt-1 text-[1.75rem] font-bold md:text-[2.25rem]">Thanks, {o.address.name.split(" ")[0]}. Your order is confirmed.</h1>
          <p className="mx-auto mt-2 max-w-lg text-ink-2">
            {o.payment.method === "cod" ? <>Keep <b className="nums text-ink">{money(o, o.totals.total)}</b> ready in cash or UPI for the courier.</> : <>We&apos;ve received <b className="nums text-ink">{money(o, o.totals.total)}</b>.</>}{" "}
            {o.shipping.type === "domestic" ? <>Expected by <b className="text-ink">{deliveryDate(o.shipping.etaMax, new Date(o.createdAt))}</b> with {o.shipping.carrierName}.</> : <>International delivery in {o.shipping.etaMin}–{o.shipping.etaMax} business days.</>}
          </p>
          <p className="mt-3 inline-flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 rounded-lg bg-info-tint px-3 py-1.5 text-xs text-info">
            <Mail className="size-3.5" /> Confirmation sent to {o.email} · <Link href="/demo/outbox" className="font-semibold underline">see demo outbox</Link>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href={`/orders/${o.id}`} className={buttonClass("primary", "md")} data-testid="view-order"><PackageSearch className="size-4" /> Track order</Link>
            <Link href={`/invoice/${o.id}`} className={buttonClass("secondary", "md")}><FileText className="size-4" /> GST invoice</Link>
            <Link href="/products" className={buttonClass("ghost", "md")}>Continue shopping</Link>
          </div>
        </div>
      ) : (
        <div>
          <p className="eyebrow">Order {o.number}</p>
          <h1 className="mt-1 text-[1.75rem] font-bold">Almost there</h1>
          <div className="mt-4"><PaymentStatePanel order={o} now={now} /></div>
        </div>
      )}

      {ok && o.guest && !account && (
        <div className="mt-8 text-left"><GuestPasswordSetup email={o.email} name={o.address.name} /></div>
      )}

      <section className="mt-8 rounded-lg border border-line bg-surface p-5 text-left" aria-label="Order details">
        <h2 className="font-sans text-base font-semibold">What you ordered</h2>
        <OrderItems order={o} />
        <div className="border-t border-line pt-4"><OrderTotals order={o} /></div>
        <div className="mt-5 border-t border-line pt-5"><OrderFacts order={o} /></div>
      </section>
    </div>
  );
}
