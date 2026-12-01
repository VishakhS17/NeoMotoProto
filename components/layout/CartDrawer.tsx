"use client";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useShop, unitPrice } from "@/components/providers/ShopProvider";
import { useCurrency } from "@/components/providers/CurrencyProvider";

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
  const { cart, cartOpen, setCartOpen, setQty, removeLine, subtotal, cartCount } = useShop();
  const { format } = useCurrency();
  const close = () => setCartOpen(false);
  return (
    <Drawer
      open={cartOpen}
      onClose={close}
      title={<span>Your cart {cartCount > 0 && <span className="nums text-ink-3">({cartCount})</span>}</span>}
      footer={
        cart.length > 0 && (
          <div className="space-y-3">
            <div className="nums flex items-baseline justify-between">
              <span className="text-ink-2">Subtotal</span>
              <span className="font-display text-xl font-bold">{format(subtotal)}</span>
            </div>
            <p className="text-xs text-ink-3">Inclusive of GST. Shipping and coupons are applied at checkout.</p>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/cart" onClick={close} className={buttonClass("secondary", "md")}>View cart</Link>
              <Link href="/checkout" onClick={close} className={buttonClass("primary", "md")}>Checkout</Link>
            </div>
          </div>
        )
      }
    >
      {cart.length === 0 ? (
        <div className="p-6">
          <EmptyState icon={<ShoppingBag />} title="Your cart is empty" body="Suspension, exhausts and lights tuned for Indian roads are waiting." action={<Link href="/products" onClick={close} className={buttonClass("primary", "md")}>Start shopping</Link>} />
        </div>
      ) : (
        <>
          <div className="border-b border-line p-4">
            <FreeShippingBar subtotal={subtotal} threshold={freeShippingInr} />
          </div>
          <ul className="divide-y divide-line">
            {cart.map((l) => {
              const cap = Math.min(l.maxPerOrder || 99, l.stock);
              return (
                <li key={l.key} className="flex gap-3 p-4">
                  <Link href={`/products/${l.slug}`} onClick={close} className="relative size-20 shrink-0 overflow-hidden rounded-md border border-line bg-surface">
                    <Image src={l.image} unoptimized={l.image.endsWith(".svg")} alt="" fill sizes="80px" className="object-contain p-1.5" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow !text-[0.6875rem] !text-ink-3">{l.brandName}</p>
                    <Link href={`/products/${l.slug}`} onClick={close} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-brand">{l.name}</Link>
                    {l.variantLabel && <p className="text-xs text-ink-3">{l.variantLabel}</p>}
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex h-9 items-center rounded-md border border-line-strong">
                        <button type="button" aria-label="Decrease quantity" onClick={() => setQty(l.key, l.qty - 1)} className="grid size-9 place-items-center hover:text-brand"><Minus className="size-4" /></button>
                        <span className="nums w-7 text-center text-sm font-semibold" aria-live="polite">{l.qty}</span>
                        <button type="button" aria-label="Increase quantity" disabled={l.qty >= cap} onClick={() => setQty(l.key, l.qty + 1)} className="grid size-9 place-items-center hover:text-brand disabled:opacity-35"><Plus className="size-4" /></button>
                      </div>
                      <span className="nums font-semibold">{format(unitPrice(l) * l.qty)}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                      {l.qty >= cap ? (
                        <p className="text-xs font-semibold text-warning">{l.stock <= l.maxPerOrder ? `Only ${l.stock} in stock` : `Limit ${cap} per order`}</p>
                      ) : <span />}
                      <button type="button" onClick={() => removeLine(l.key)} className="inline-flex items-center gap-1 text-xs text-ink-3 hover:text-danger">
                        <Trash2 className="size-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Drawer>
  );
}
