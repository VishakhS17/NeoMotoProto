"use client";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useCart } from "@/components/cart/useCart";
import { CartLineItem } from "@/components/cart/CartLineItem";
import { CouponBox } from "@/components/cart/CouponBox";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { MoneyText } from "@/components/ui/Price";

export function FreeShippingBar({ subtotal, threshold }: { subtotal: number; threshold: number }) {
  const { format } = useCurrency();
  const pct = Math.min(100, (subtotal / threshold) * 100);
  const left = threshold - subtotal;
  return (
    <div>
      <p className="nums text-sm text-ink-2">
        {left > 0 ? (
          <>Add <span className="font-semibold text-ink">{format(left)}</span> more for free shipping across India</>
        ) : (
          <span className="font-semibold text-success">You’ve unlocked free shipping across India</span>
        )}
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Free shipping progress">
        <div className="h-full -skew-x-[12deg] rounded-full bg-brand-signal transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CartDrawer({ freeShippingInr }: { freeShippingInr: number }) {
  const { lines, cartOpen, setCartOpen, subtotal, discount, cartCount, blocking } = useCart();
  const { format } = useCurrency();
  const close = () => setCartOpen(false);
  return (
    <Drawer
      open={cartOpen}
      onClose={close}
      title={<span>Your cart {cartCount > 0 && <span className="nums text-ink-3">({cartCount})</span>}</span>}
      footer={
        lines.length > 0 && (
          <div className="space-y-3">
            <CouponBox compact showHints={false} />
            <div className="nums space-y-1">
              {discount > 0 && (
                <div className="flex justify-between text-sm text-success"><span>Coupon</span><span>−{format(discount)}</span></div>
              )}
              <div className="flex items-baseline justify-between">
                <span className="text-ink-2">Subtotal</span>
                <span className="font-tech text-xl font-bold" data-testid="drawer-subtotal"><MoneyText value={format(subtotal - discount)} /></span>
              </div>
            </div>
            <p className="text-xs text-ink-3">Inclusive of GST. Shipping is calculated at checkout.</p>
            {blocking.length > 0 && <p className="rounded-md bg-danger-tint px-3 py-2 text-xs font-semibold text-danger">Fix the stock issue above to check out.</p>}
            <div className="grid grid-cols-2 gap-2">
              <Link href="/cart" onClick={close} className={buttonClass("secondary", "md")}>View cart</Link>
              {blocking.length > 0 ? (
                <span className={buttonClass("primary", "md", "pointer-events-none opacity-50")} aria-disabled="true">Checkout</span>
              ) : (
                <Link href="/checkout" onClick={close} className={buttonClass("primary", "md")}>Checkout</Link>
              )}
            </div>
          </div>
        )
      }
    >
      {lines.length === 0 ? (
        <div className="p-6">
          <EmptyState icon={<ShoppingBag />} title="Your cart is empty" body="Suspension, exhausts and lights tuned for Indian roads are waiting." action={<Link href="/products" onClick={close} className={buttonClass("primary", "md")}>Start shopping</Link>} />
        </div>
      ) : (
        <>
          <div className="border-b border-line p-4">
            <FreeShippingBar subtotal={subtotal - discount} threshold={freeShippingInr} />
          </div>
          <ul className="divide-y divide-line">
            {lines.map((l) => <CartLineItem key={l.key} line={l} onNavigate={close} />)}
          </ul>
        </>
      )}
    </Drawer>
  );
}
