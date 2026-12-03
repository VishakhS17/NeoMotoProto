"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BadgeCheck, Heart, PackageCheck, RotateCcw, ShieldCheck, Star, Timer, Truck } from "lucide-react";
import type { Carrier, FlashSale, Product, Zone } from "@/lib/types";
import { cn } from "@/lib/format";
import { defaultSelection, resolve } from "@/lib/variants";
import { waLink } from "@/lib/whatsapp";
import type { CodRules, ShippingRules } from "@/lib/shipping";
import { useShop } from "@/components/providers/ShopProvider";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useToast } from "@/components/ui/Toast";
import { Price } from "@/components/ui/Price";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/layout/WhatsAppFloat";
import { QtyStepper, VariantPicker } from "@/components/shop/BuyControls";
import { EmiWidget, type EmiSettings } from "./EmiWidget";
import { DeliveryEstimator } from "./DeliveryEstimator";
import { WholesalePanel } from "./WholesalePanel";
import { tradeStore } from "@/lib/demo-stores";

export type BuyBoxProduct = Pick<
  Product,
  "slug" | "name" | "price" | "salePrice" | "stock" | "maxPerOrder" | "options" | "variants" | "rating" | "highlights" | "weightGrams" | "collection" | "wholesale" | "isPlaceholder" | "images"
> & { brandName: string; brandSlug: string; collectionName: string; reviewCount: number; partCode: string };

const noop = () => () => {};

/** S4 buy box plus the A1–A4 and I1 widgets, all driven by the selected variant and quantity. */
export function ProductBuyBox({
  product,
  flash,
  whatsapp,
  emi,
  shipping,
  cod,
  carriers,
  zones,
  dutiesNotice,
  tradeMinOrderInr,
}: {
  product: BuyBoxProduct;
  flash: FlashSale | null;
  whatsapp: { number: string; template: string };
  emi: EmiSettings;
  shipping: ShippingRules;
  cod: CodRules;
  carriers: Carrier[];
  zones: Zone[];
  dutiesNotice: string;
  tradeMinOrderInr: number;
}) {
  const p = product;
  const router = useRouter();
  const { toast } = useToast();
  const { format } = useCurrency();
  const { addToCart, setCartOpen, isWishlisted, toggleWishlist } = useShop();
  const [sel, setSel] = useState(() => defaultSelection(p));
  const [qty, setQty] = useState(1);
  const r = resolve(p, sel);
  // Flash sale (C1): flash price and a per-customer cap.
  const flashLeft = flash ? flash.totalUnits - flash.unitsSold : 0;
  const salePrice = flash ? flash.flashPrice : r.salePrice;
  const unit = flash ? flash.flashPrice : r.unit;
  // A1: approved trade accounts can buy trade-programme parts up to stock (to reach the higher tiers).
  const tradeOn = tradeStore.useValue()?.status === "approved" && !!p.wholesale && !flash;
  const cap = flash ? Math.min(r.cap, flash.perCustomerCap, flashLeft) : tradeOn ? r.stock : r.cap;
  const q = Math.min(qty, Math.max(1, cap));
  const out = r.stock <= 0;
  const wished = isWishlisted(p.slug);

  // Page link for the WhatsApp message (needs the browser's origin).
  const origin = useSyncExternalStore(noop, () => window.location.origin, () => "");
  const variantText = r.label ? ` (${r.label})` : "";
  const waText = whatsapp.template
    .replace("{product}", p.name)
    .replace("{variant}", variantText)
    .replace("{price}", format(unit))
    .replace("{url}", `${origin}/products/${p.slug}`);

  const line = () => ({
    slug: p.slug,
    name: p.name,
    brandName: p.brandName,
    image: p.images[0],
    price: r.price,
    salePrice,
    maxPerOrder: flash ? Math.min(p.maxPerOrder, flash.perCustomerCap) : tradeOn ? r.stock : p.maxPerOrder,
    stock: r.stock,
    variantId: r.variant?.id,
    variantLabel: r.label,
  });
  const add = (thenCheckout = false) => {
    const res = addToCart(line(), q);
    if (res.added > 0) {
      if (res.capped) toast({ tone: "info", title: "Quantity capped", body: `Only ${cap} per order. We added ${res.added}.` });
      if (thenCheckout) router.push("/checkout");
      else setCartOpen(true);
    } else if (thenCheckout) router.push("/checkout");
    else toast({ tone: "info", title: "Quantity limit reached", body: `You already have the maximum of ${cap} in your cart.` });
  };

  // Mobile sticky bar appears once the main buttons scroll out of view.
  const ctaRef = useRef<HTMLDivElement>(null);
  const [sticky, setSticky] = useState(false);
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setSticky(el.getBoundingClientRect().bottom < 0));
    };
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  useEffect(() => {
    document.body.classList.toggle("pdp-sticky", sticky);
    return () => document.body.classList.remove("pdp-sticky");
  }, [sticky]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <Link href={`/brands/${p.brandSlug}`} className="eyebrow hover:underline">{p.brandName}</Link>
          <span aria-hidden className="h-3 w-[2px] -skew-x-[12deg] bg-line-strong" />
          <span className="tech text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-ink-2" data-testid="part-code"><span className="sr-only">Part code </span>{p.partCode}</span>
        </p>
        <h1 className="mt-2 text-[1.375rem] font-bold leading-[1.2] tracking-[0.01em] md:text-[1.75rem]">{p.name}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          {p.rating ? (
            <a href="#reviews" className="nums inline-flex items-center gap-1 text-ink-2 hover:text-brand">
              <Star className="size-4 fill-brand-signal text-brand-signal" aria-hidden />
              <span className="font-semibold text-ink">{p.rating.toFixed(1)}</span> · {p.reviewCount} reviews
            </a>
          ) : (
            <a href="#reviews" className="text-ink-3 hover:text-brand">No reviews yet</a>
          )}
          <span className="text-line-strong" aria-hidden>|</span>
          <Link href={`/collections/${p.collection}`} className="text-ink-2 hover:text-brand">{p.collectionName}</Link>
          {p.isPlaceholder && <Badge tone="demo">Placeholder product</Badge>}
        </div>
      </div>

      {flash && (
        <div className="rounded-lg border border-brand/30 bg-brand-tint p-3.5 text-sm" data-testid="flash-sale">
          <p className="flex flex-wrap items-center gap-2 font-semibold text-brand-strong">
            <Timer className="size-4" /> {flash.title} · limit {flash.perCustomerCap} per customer
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
            <div className="h-full -skew-x-[12deg] bg-brand-signal" style={{ width: `${(flash.unitsSold / flash.totalUnits) * 100}%` }} />
          </div>
          <p className="nums mt-1.5 text-xs text-ink-2">{flash.unitsSold} of {flash.totalUnits} claimed · ends {new Date(flash.endsAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
        </div>
      )}

      <Price price={r.price} salePrice={salePrice} size="lg" />

      <VariantPicker product={p} selection={sel} onChange={(s) => { setSel(s); setQty(1); }} />

      {p.highlights.length > 0 && (
        <ul className="grid gap-1.5 text-sm text-ink-2 sm:grid-cols-2">
          {p.highlights.map((h) => <li key={h} className="flex gap-2"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-success" />{h}</li>)}
        </ul>
      )}

      {/* Stock line */}
      <p className={cn("nums text-sm font-semibold", out ? "text-danger" : r.stock <= 3 ? "text-warning" : "text-success")} data-testid="stock-line">
        {out ? "Sold out" : r.stock <= 3 ? `Only ${r.stock} left in stock` : "In stock · ships from Bengaluru in 1–2 business days"}
      </p>

      <div ref={ctaRef} className="flex flex-col gap-3">
        {!out ? (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <QtyStepper value={q} max={cap} onChange={setQty} />
              <p className="nums text-xs text-ink-3" data-testid="qty-cap">
                {q >= cap ? <span className="font-semibold text-warning">Max {cap} per order{flash ? " in the flash sale" : ""}</span> : tradeOn ? `Trade account · ${cap} in stock` : `Limit ${cap} per order`}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 xl:flex-nowrap">
              <Button size="lg" className="min-w-0 basis-full xl:basis-0 xl:flex-1" onClick={() => add(false)}>Add to cart</Button>
              <Button size="lg" variant="secondary" className="min-w-0 flex-1" onClick={() => add(true)}>Buy now</Button>
              <button
                type="button"
                onClick={() => { const now = toggleWishlist(p.slug); toast({ tone: "success", title: now ? "Saved to wishlist" : "Removed from wishlist", body: p.name }); }}
                aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={wished}
                className="grid size-13 shrink-0 place-items-center rounded-md border border-line-strong bg-surface hover:border-ink"
              >
                <Heart className={cn("size-5", wished && "fill-brand-signal text-brand-signal")} />
              </button>
            </div>
          </>
        ) : (
          <div className="flex gap-3">
            <Button size="lg" className="flex-1" disabled>Sold out</Button>
            <button
              type="button"
              onClick={() => toggleWishlist(p.slug)}
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wished}
              className="grid size-13 shrink-0 place-items-center rounded-md border border-line-strong bg-surface hover:border-ink"
            >
              <Heart className={cn("size-5", wished && "fill-brand-signal text-brand-signal")} />
            </button>
          </div>
        )}
        <a
          href={waLink(whatsapp.number, waText)}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="wa-product"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-whatsapp/40 bg-surface text-[0.9375rem] font-semibold text-whatsapp transition-colors hover:bg-whatsapp hover:text-white"
        >
          <WhatsAppIcon className="size-5" /> Ask about this product on WhatsApp
        </a>
      </div>

      <EmiWidget amountInr={unit * q} collection={p.collection} emi={emi} />
      <DeliveryEstimator
        weightGrams={p.weightGrams * q}
        valueInr={unit * q}
        collection={p.collection}
        collectionName={p.collectionName}
        carriers={carriers}
        zones={zones}
        shipping={shipping}
        cod={cod}
        dutiesNotice={dutiesNotice}
      />
      <WholesalePanel product={{ slug: p.slug, name: p.name }} wholesale={p.wholesale} retailUnitInr={r.unit} qty={q} variantLabel={r.label} minOrderInr={tradeMinOrderInr} />

      {/* Trust notes */}
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line text-sm">
        {[
          { icon: ShieldCheck, t: "Genuine parts", s: `Sold and supported by Neomoto` },
          { icon: Truck, t: "Tracked delivery", s: `Free over ${format(shipping.freeAboveInr)} in India` },
          { icon: RotateCcw, t: "7-day replacement", s: "For transit damage or defects" },
          { icon: PackageCheck, t: "GST invoice", s: "With every order, B2B on request" },
        ].map(({ icon: I, t, s }) => (
          <li key={t} className="flex items-start gap-2.5 bg-surface p-3">
            <I className="mt-0.5 size-[18px] shrink-0 text-brand" />
            <span className="min-w-0">
              <span className="block font-semibold leading-snug text-ink">{t}</span>
              <span className="block text-xs leading-snug text-ink-3">{s}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="-mt-2 text-xs text-ink-3">
        See the <Link href="/policies/shipping" className="underline hover:text-brand">shipping</Link> and{" "}
        <Link href="/policies/refund" className="underline hover:text-brand">refund</Link> policies.
      </p>

      {/* Mobile sticky add-to-cart */}
      <div className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-2.5 shadow-sheet backdrop-blur transition-transform duration-200 md:hidden", sticky ? "translate-y-0" : "translate-y-full")} aria-hidden={!sticky}>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-ink-3">{p.name}{r.label ? ` · ${r.label}` : ""}</p>
            <p className="nums font-semibold text-ink">{format(unit)}</p>
          </div>
          <Button size="md" disabled={out} tabIndex={sticky ? 0 : -1} onClick={() => add(false)}>{out ? "Sold out" : "Add to cart"}</Button>
        </div>
      </div>
    </div>
  );
}
