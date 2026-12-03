"use client";
import Image from "next/image";
import Link from "next/link";
import { Heart, Eye, Plus, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/format";
import { Badge } from "./Badge";
import { Price } from "./Price";
import { Brackets } from "./Brackets";

export type ProductCardData = Pick<
  Product,
  "slug" | "name" | "brand" | "price" | "salePrice" | "images" | "ribbon" | "stock" | "rating" | "reviews" | "isPlaceholder" | "variants"
> & { brandName?: string; partCode?: string };

export function ProductCard({
  product,
  wishlisted,
  onToggleWishlist,
  onQuickView,
  onAdd,
  priority,
  className,
}: {
  product: ProductCardData;
  wishlisted?: boolean;
  onToggleWishlist?: () => void;
  onQuickView?: () => void;
  onAdd?: () => void;
  priority?: boolean;
  className?: string;
}) {
  const p = product;
  const href = `/products/${p.slug}`;
  const out = p.stock <= 0;
  const low = !out && p.stock <= 3;
  const ribbon = out ? null : p.ribbon;
  return (
    <article className={cn("group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface transition-[box-shadow,border-color,translate] duration-150 ease-brand hover:-translate-y-1 hover:border-brand-signal/60 hover:shadow-glow", className)}>
      <div className="relative aspect-square overflow-hidden border-b border-line bg-surface">
        <Link href={href} aria-label={p.name} className="absolute inset-0">
          <Image
            src={p.images[0]}
            unoptimized={p.images[0].endsWith(".svg")}
            alt=""
            fill
            sizes="(min-width:1280px) 20vw, (min-width:768px) 30vw, 50vw"
            priority={priority}
            className={cn("object-contain p-3 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04]", out && "opacity-60")}
          />
        </Link>
        <Brackets mode="hover" />
        {p.partCode && (
          <span className="tech pointer-events-none absolute right-1.5 top-1.5 z-[1] bg-surface/90 px-1 py-0.5 text-[0.75rem] font-semibold uppercase leading-none tracking-[0.06em] text-ink-3 transition-colors group-hover:text-brand" data-testid="part-code">
            {p.partCode}
          </span>
        )}
        <div className={cn("pointer-events-none absolute left-2 flex flex-col items-start gap-1", p.partCode ? "top-7 sm:top-2" : "top-2")}>
          {out && <Badge tone="stock-out">Sold out</Badge>}
          {ribbon === "Best Seller" && <Badge tone="bestseller">Best seller</Badge>}
          {(ribbon === "New Arrival" || ribbon === "New") && <Badge tone="new">New</Badge>}
          {p.isPlaceholder && <Badge tone="demo">Placeholder</Badge>}
        </div>
        {onToggleWishlist && (
          <button
            type="button"
            onClick={onToggleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
            className="absolute bottom-2 right-2 z-[3] grid size-9 place-items-center rounded-full bg-surface/90 text-ink shadow-sm backdrop-blur transition hover:text-brand"
          >
            <Heart className={cn("size-[18px]", wishlisted && "fill-brand-signal text-brand-signal")} />
          </button>
        )}
        {onQuickView && (
          <button
            type="button"
            onClick={onQuickView}
            className="absolute bottom-2 left-2 right-[3.25rem] z-[3] hidden h-9 items-center justify-center gap-1.5 rounded-md bg-surface/95 text-sm font-semibold text-ink opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100 md:flex"
          >
            <Eye className="size-4" /> Quick view
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3 md:p-3.5">
        {p.brandName && <p className="eyebrow !tracking-[0.12em] !text-ink-3">{p.brandName}</p>}
        <h3 className="line-clamp-2 min-h-[2.5em] font-sans text-sm font-semibold leading-[1.25] text-ink md:text-[0.9375rem]">
          <Link href={href} className="hover:text-brand">{p.name}</Link>
        </h3>
        {p.rating ? (
          <p className="nums flex items-center gap-1 text-xs text-ink-3">
            <Star className="size-3.5 fill-brand-signal text-brand-signal" aria-hidden />
            <span className="font-semibold text-ink-2">{p.rating.toFixed(1)}</span> ({p.reviews.length})
          </p>
        ) : (
          <p className="text-xs text-ink-3">&nbsp;</p>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
          <Price price={p.price} salePrice={p.salePrice} size="sm" />
          {onAdd && !out && (
            <button
              type="button"
              onClick={onAdd}
              aria-label={`Add ${p.name} to cart`}
              className="grid size-9 shrink-0 place-items-center rounded-md bg-ink text-white transition-colors hover:bg-brand"
            >
              <Plus className="size-[18px]" />
            </button>
          )}
        </div>
        {low && <p className="text-xs font-semibold text-warning">Only {p.stock} left</p>}
        {p.variants.length > 0 && !low && <p className="text-xs text-ink-3">{p.variants.length} options</p>}
      </div>
    </article>
  );
}
