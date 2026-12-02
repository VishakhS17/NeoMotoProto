"use client";
import { useState } from "react";
import { ProductCard, type ProductCardData } from "@/components/ui/ProductCard";
import { useShop } from "@/components/providers/ShopProvider";
import { useToast } from "@/components/ui/Toast";
import type { Product } from "@/lib/types";
import { QuickView } from "./QuickView";

export type QuickData = {
  images: string[];
  highlights: string[];
  options: Product["options"];
  collectionName: string | null;
  collection: string;
};

export type ShopCard = ProductCardData & { maxPerOrder: number; brandName: string; quick?: QuickData };

/** ProductCard wired to the browser cart, wishlist and quick view. Variant products open quick view to pick an option. */
export function ShopProductCard({ product, priority, className }: { product: ShopCard; priority?: boolean; className?: string }) {
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useShop();
  const { toast } = useToast();
  const [quick, setQuick] = useState(false);
  const p = product;
  const hasVariants = p.variants.length > 0;

  const onAdd = () => {
    if (hasVariants && p.quick) {
      setQuick(true);
      return;
    }
    const r = addToCart({
      slug: p.slug,
      name: p.name,
      brandName: p.brandName,
      image: p.images[0],
      price: p.price,
      salePrice: p.salePrice,
      maxPerOrder: p.maxPerOrder,
      stock: p.stock,
    });
    if (r.added > 0) setCartOpen(true);
    else toast({ tone: "info", title: "Quantity limit reached", body: `${p.name} is limited to ${Math.min(p.maxPerOrder, p.stock)} per order.` });
  };

  return (
    <>
      <ProductCard
        product={p}
        priority={priority}
        className={className}
        wishlisted={isWishlisted(p.slug)}
        onToggleWishlist={() => {
          const now = toggleWishlist(p.slug);
          toast({ tone: "success", title: now ? "Saved to wishlist" : "Removed from wishlist", body: p.name });
        }}
        onQuickView={p.quick ? () => setQuick(true) : undefined}
        onAdd={onAdd}
      />
      {p.quick && quick && <QuickView product={p} open={quick} onClose={() => setQuick(false)} />}
    </>
  );
}
