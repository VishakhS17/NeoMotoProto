"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Clock, Loader2, RefreshCw, ShoppingCart, XCircle } from "lucide-react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { useShop } from "@/components/providers/ShopProvider";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClass } from "@/components/ui/Button";
import { mmss } from "@/components/checkout/FakeGateway";
import { codBlockReason } from "@/lib/shipping";
import { convertToCod, holdLeftMs, money, recordPayment, type Order } from "@/lib/orders";

/** Why this order can't switch to COD (null when it can). */
export function useCodSwitchReason(o: Order): string | null {
  const config = useCommerce();
  if (o.shipping.type !== "domestic") return "COD is for Indian addresses only.";
  const carrier = config.carriers.find((c) => c.id === o.shipping.carrierId);
  return (
    codBlockReason(config.cod, {
      valueInr: o.totals.subtotal - o.totals.discount,
      collections: [...new Set(o.lines.map((l) => l.collection))],
      pin: o.address.postal,
      collectionNames: config.collectionNames,
    }) ?? (carrier && !carrier.supportsCod ? `${carrier.name} doesn't collect cash.` : null)
  );
}

/**
 * Everything that isn't a happy path for payment (C2/C3): failed with retry, pending, confirming
 * after a closed tab, amount mismatch, and expired holds. Returns null for paid and COD orders.
 */
export function PaymentStatePanel({ order: o, now }: { order: Order; now: number }) {
  const router = useRouter();
  const { addToCart, setCartOpen } = useShop();
  const config = useCommerce();
  const codReason = useCodSwitchReason(o);
  const left = holdLeftMs(o, now);

  const restoreCart = () => {
    for (const l of o.lines) {
      const m = config.products[l.slug];
      const variantId = l.key.includes(":") ? l.key.split(":")[1] : undefined;
      addToCart({ slug: l.slug, name: l.name, brandName: l.brandName, image: l.image, price: l.mrpInr, salePrice: l.unitInr < l.mrpInr ? l.unitInr : null, variantId, variantLabel: l.variantLabel, maxPerOrder: m?.maxPerOrder ?? 5, stock: m ? (variantId ? m.variantStock[variantId] ?? m.stock : m.stock) : 5 }, l.qty);
    }
    setCartOpen(true);
  };

  if (o.status === "payment_failed" || o.status === "awaiting_payment")
    return (
      <div className="rounded-lg border border-danger/30 bg-danger-tint/60 p-5" data-testid="state-failed">
        <p className="flex items-center gap-2 text-lg font-semibold text-danger">
          <XCircle className="size-5" /> {o.status === "payment_failed" ? "Payment didn't go through" : "Payment not completed"}
        </p>
        <p className="mt-1 text-sm text-ink-2">
          {o.status === "payment_failed" ? "Your bank declined it and nothing was charged." : "You left the payment page before finishing."}{" "}
          {left > 0 ? <>We&apos;re holding your parts for <b className="nums text-ink">{mmss(left)}</b>.</> : null}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => router.push(`/pay/${o.id}`)} data-testid="retry-payment"><RefreshCw className="size-4" /> Retry payment</Button>
          {o.payment.method !== "intl_card" && (
            codReason ? (
              <span className="inline-flex items-center rounded-md border border-line bg-surface px-3 text-xs text-ink-2" title={codReason}>COD unavailable: {codReason}</span>
            ) : (
              <Button variant="secondary" onClick={() => convertToCod(o.id)} data-testid="switch-cod">Pay by cash on delivery instead</Button>
            )
          )}
        </div>
        <p className="mt-3 text-xs text-ink-3">Attempts so far: {o.payment.attempts.length}. Every retry uses a new payment reference, so you can&apos;t be charged twice.</p>
      </div>
    );

  if (o.status === "payment_pending")
    return (
      <div className="rounded-lg border border-warning/30 bg-warning-tint/60 p-5" data-testid="state-pending">
        <p className="flex items-center gap-2 text-lg font-semibold text-warning"><Clock className="size-5" /> Waiting for your bank to confirm</p>
        <p className="mt-1 text-sm text-ink-2">This usually takes a few minutes. Don&apos;t pay again: we&apos;ll update this page and email you either way.</p>
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-md border border-dashed border-info/40 bg-surface p-3">
          <Badge tone="demo">Demo</Badge>
          <Button size="sm" variant="secondary" onClick={() => recordPayment(o.id, "success", { source: "late webhook" })} data-testid="pending-confirm">Bank confirms</Button>
          <Button size="sm" variant="secondary" onClick={() => recordPayment(o.id, "fail", { source: "late webhook" })}>Bank declines</Button>
        </div>
      </div>
    );

  if (o.status === "confirming")
    return (
      <div className="rounded-lg border border-info/30 bg-info-tint/60 p-5" data-testid="state-confirming">
        <p className="flex items-center gap-2 text-lg font-semibold text-info"><Loader2 className="size-5 animate-spin" /> Confirming your payment</p>
        <p className="mt-1 text-sm text-ink-2">The bank took the payment but your browser didn&apos;t come back to us. We&apos;re waiting for the gateway&apos;s confirmation (webhook); it arrives in a few seconds.</p>
      </div>
    );

  if (o.status === "on_hold")
    return (
      <div className="rounded-lg border border-warning/30 bg-warning-tint/60 p-5" data-testid="state-onhold">
        <p className="flex items-center gap-2 text-lg font-semibold text-warning"><AlertTriangle className="size-5" /> We&apos;re checking your payment</p>
        <p className="nums mt-1 text-sm text-ink-2">
          We received {money(o, o.payment.paidAmountInr ?? 0)}, but the order total is {money(o, o.totals.total)}. Our team will call you within one business day to settle the difference or refund it. The order won&apos;t ship until then.
        </p>
      </div>
    );

  if (o.status === "cancelled")
    return (
      <div className="rounded-lg border border-line bg-sunken p-5" data-testid="state-cancelled">
        <p className="text-lg font-semibold">Order cancelled</p>
        <p className="mt-1 text-sm text-ink-2">{o.events.filter((e) => /cancel/i.test(e.text)).at(-1)?.text ?? "This order was cancelled."}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={restoreCart}><ShoppingCart className="size-4" /> Add these items to my cart</Button>
          <Link href="/products" className={buttonClass("ghost", "md")}>Keep shopping</Link>
        </div>
      </div>
    );

  return null;
}
