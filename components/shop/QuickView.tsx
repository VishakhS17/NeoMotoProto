"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Heart, Star } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Price } from "@/components/ui/Price";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useShop } from "@/components/providers/ShopProvider";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/format";
import { defaultSelection, resolve } from "@/lib/variants";
import { QtyStepper, VariantPicker } from "./BuyControls";
import type { ShopCard } from "./ShopProductCard";

/** S4 quick view: pick a variant and quantity and add to cart without leaving the listing. */
export function QuickView({ product, open, onClose }: { product: ShopCard; open: boolean; onClose: () => void }) {
  const p = product;
  const q = p.quick!;
  const full = { ...p, options: q.options };
  const [sel, setSel] = useState(() => defaultSelection(full));
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const { addToCart, setCartOpen, isWishlisted, toggleWishlist } = useShop();
  const { toast } = useToast();
  const r = resolve(full, sel);
  const qtyNow = Math.min(qty, Math.max(1, r.cap));

  const add = () => {
    const res = addToCart(
      { slug: p.slug, name: p.name, brandName: p.brandName, image: p.images[0], price: r.price, salePrice: r.salePrice, maxPerOrder: p.maxPerOrder, stock: r.stock, variantId: r.variant?.id, variantLabel: r.label },
      qtyNow,
    );
    if (res.added > 0) {
      onClose();
      setCartOpen(true);
    } else toast({ tone: "info", title: "Quantity limit reached", body: `Limit ${r.cap} per order for this item.` });
  };

  return (
    <Modal open={open} onClose={onClose} title="Quick view" size="lg">
      <div className="grid gap-5 md:grid-cols-[1fr_1.1fr] md:gap-7">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-lg border border-line bg-surface">
            <Image src={q.images[img]} unoptimized={q.images[img].endsWith(".svg")} alt={p.name} fill sizes="(min-width:768px) 380px, 90vw" className="object-contain p-4 mix-blend-multiply" />
            {p.isPlaceholder && <Badge tone="demo" className="absolute left-2 top-2">Placeholder</Badge>}
          </div>
          {q.images.length > 1 && (
            <div className="mt-2 flex gap-2">
              {q.images.map((src, i) => (
                <button key={src} type="button" onClick={() => setImg(i)} aria-label={`Image ${i + 1}`} aria-pressed={img === i} className={cn("relative size-16 overflow-hidden rounded-md border-2 bg-surface", img === i ? "border-brand-signal" : "border-line")}>
                  <Image src={src} unoptimized={src.endsWith(".svg")} alt="" fill sizes="64px" className="object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <p className="eyebrow">{p.brandName}{q.collectionName ? ` · ${q.collectionName}` : ""}</p>
          <h2 className="mt-1 text-xl font-bold leading-tight md:text-2xl">{p.name}</h2>
          {p.rating ? (
            <p className="nums mt-2 flex items-center gap-1 text-sm text-ink-2">
              <Star className="size-4 fill-brand-signal text-brand-signal" aria-hidden /> <span className="font-semibold">{p.rating.toFixed(1)}</span> · {p.reviews.length} reviews
            </p>
          ) : null}
          <Price price={r.price} salePrice={r.salePrice} size="lg" className="mt-3" />
          {q.highlights.length > 0 && (
            <ul className="mt-4 space-y-1.5 text-sm text-ink-2">
              {q.highlights.map((h) => (
                <li key={h} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-success" />{h}</li>
              ))}
            </ul>
          )}
          <div className="mt-5">
            <VariantPicker product={full} selection={sel} onChange={(s) => { setSel(s); setQty(1); }} size="sm" />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {r.stock > 0 ? (
              <>
                <QtyStepper value={qtyNow} max={r.cap} onChange={setQty} />
                <Button onClick={add} className="min-w-40 flex-1">Add to cart</Button>
              </>
            ) : (
              <p className="font-semibold text-danger">This option is sold out.</p>
            )}
            <button
              type="button"
              aria-label={isWishlisted(p.slug) ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={isWishlisted(p.slug)}
              onClick={() => toggleWishlist(p.slug)}
              className="grid size-11 place-items-center rounded-md border border-line-strong hover:border-ink"
            >
              <Heart className={cn("size-5", isWishlisted(p.slug) && "fill-brand-signal text-brand-signal")} />
            </button>
          </div>
          {r.stock > 0 && r.stock <= 3 && <p className="mt-2 text-sm font-semibold text-warning">Only {r.stock} left</p>}
          {r.stock > 0 && <p className="nums mt-2 text-xs text-ink-3">Limit {r.cap} per order</p>}
          <Link href={`/products/${p.slug}`} className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-brand hover:text-brand-strong">
            View full details <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </Modal>
  );
}
