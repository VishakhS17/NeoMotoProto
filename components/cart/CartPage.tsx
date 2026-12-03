"use client";
import Link from "next/link";
import { ArrowRight, Building2, CreditCard, FileText, Lock, ShoppingBag, Truck } from "lucide-react";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { FreeShippingBar } from "@/components/layout/CartDrawer";
import { emiPerMonth } from "@/lib/format";
import { CartLineItem } from "./CartLineItem";
import { CouponBox } from "./CouponBox";
import { useCart } from "./useCart";
import { MoneyText } from "@/components/ui/Price";

/** C1 full cart page. */
export function CartPage() {
  const hydrated = useHydrated();
  const { lines, subtotal, discount, blocking, config, cartCount, trade } = useCart();
  const { format, currency } = useCurrency();
  const net = subtotal - discount;
  const free = net >= config.shipping.freeAboveInr;
  const emi = config.emi;
  const longest = Math.max(...emi.tenures);

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-5 md:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <h1 className="mt-3 text-[1.875rem] font-bold md:text-[2.5rem]">
        Your cart {hydrated && cartCount > 0 && <span className="nums text-ink-3">({cartCount})</span>}
      </h1>

      {!hydrated ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : lines.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={<ShoppingBag />}
          title="Your cart is empty"
          body="Suspension, exhausts and lights tuned for Indian roads are waiting."
          action={<Link href="/products" className={buttonClass("primary", "md")}>Start shopping</Link>}
        />
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px] lg:gap-8">
          <section aria-label="Items" className="rounded-lg border border-line bg-surface px-4 md:px-5">
            <div className="border-b border-line py-4">
              <FreeShippingBar subtotal={net} threshold={config.shipping.freeAboveInr} />
            </div>
            <ul className="divide-y divide-line">
              {lines.map((l) => <CartLineItem key={l.key} line={l} size="lg" />)}
            </ul>
          </section>

          <aside className="rounded-lg border border-line bg-surface p-5 lg:sticky lg:top-24" aria-label="Order summary">
            <h2 className="text-lg font-semibold">Summary</h2>
            {trade.approved && trade.account && (
              <div className="mt-3 rounded-md border border-success/30 bg-success-tint/60 p-3 text-sm" data-testid="cart-trade">
                <p className="flex items-center gap-1.5 font-semibold text-ink"><Building2 className="size-4 text-success" /> Trade account · {trade.account.businessName}</p>
                <p className="nums mt-0.5 text-xs text-ink-2">GSTIN {trade.account.gstin} · B2B GST invoice</p>
                {trade.savings > 0 && <p className="nums mt-1.5 font-semibold text-success">Tier pricing saves {format(trade.savings)}</p>}
                {trade.blocked && (
                  <p className="nums mt-1.5 text-xs font-semibold text-warning">
                    Tier prices apply to trade orders from {format(config.tradeMinOrderInr)}. Add about {format(trade.shortBy)} of trade parts to unlock them.
                  </p>
                )}
                {!trade.has && <p className="mt-1.5 text-xs text-ink-2">No parts in the trade programme yet. Look for the MOQ table on product pages.</p>}
                <Link href="/wholesale/invoice-preview" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"><FileText className="size-3.5" /> Preview the B2B invoice</Link>
              </div>
            )}
            <div className="mt-4"><CouponBox /></div>
            <dl className="nums mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-ink-2">Subtotal{trade.savings > 0 ? " (trade prices)" : ""}</dt><dd>{format(subtotal)}</dd></div>
              {discount > 0 && <div className="flex justify-between text-success"><dt>Coupon discount</dt><dd>−{format(discount)}</dd></div>}
              <div className="flex justify-between">
                <dt className="text-ink-2">Shipping</dt>
                <dd className={free ? "font-semibold text-success" : "text-ink-2"}>{free ? "Free standard" : `From ${format(config.shipping.flatBelowInr)}`}</dd>
              </div>
              <div aria-hidden className="rule-ticks h-[5px]" />
              <div className="flex items-baseline justify-between pt-1">
                <dt className="font-semibold">Estimated total</dt>
                <dd className="font-tech text-2xl font-bold" data-testid="cart-total"><MoneyText value={format(net + (free ? 0 : config.shipping.flatBelowInr))} /></dd>
              </div>
            </dl>
            <p className="mt-1 text-xs text-ink-3">Prices include GST. Couriers, COD and the GST invoice are finalised at checkout.</p>

            <p className="nums mt-4 flex items-start gap-2 rounded-md bg-sunken px-3 py-2.5 text-sm text-ink-2">
              <CreditCard className="mt-0.5 size-4 shrink-0 text-brand" />
              {currency.code !== "INR" ? (
                <span>EMI is available on Indian cards only.</span>
              ) : net >= emi.minInr ? (
                <span>EMI from <b className="text-ink">{format(Math.ceil(emiPerMonth(net, longest, emi.annualRatePercent)))}/month</b> at checkout{lines.some((l) => l.meta && emi.noCostOffer.collections.includes(l.meta.collection)) && net >= emi.noCostOffer.minInr ? ", with no-cost EMI on suspension" : ""}.</span>
              ) : (
                <span data-testid="cart-emi-na">EMI not available below {format(emi.minInr)}. Pay Later works from any amount.</span>
              )}
            </p>

            {blocking.length > 0 && (
              <p className="mt-4 rounded-md bg-danger-tint px-3 py-2 text-sm font-semibold text-danger" role="alert">
                {blocking.length === 1 ? "One item has" : `${blocking.length} items have`} a stock problem. Fix it to continue.
              </p>
            )}
            {blocking.length > 0 ? (
              <span className={buttonClass("primary", "lg", "mt-4 w-full pointer-events-none opacity-50")} aria-disabled="true">Checkout</span>
            ) : (
              <Link href="/checkout" className={buttonClass("primary", "lg", "mt-4 w-full")} data-testid="to-checkout">
                Checkout <ArrowRight className="size-4" />
              </Link>
            )}
            <Link href="/products" className="mt-3 block text-center text-sm font-semibold text-ink-2 hover:text-brand">Continue shopping</Link>
            <ul className="mt-5 space-y-2 border-t border-line pt-4 text-xs text-ink-3">
              <li className="flex items-center gap-2"><Lock className="size-3.5" /> Secure checkout · UPI, cards, netbanking, EMI, COD</li>
              <li className="flex items-center gap-2"><Truck className="size-3.5" /> Tracked delivery from Bengaluru · ships worldwide</li>
            </ul>
          </aside>
        </div>
      )}
    </div>
  );
}
