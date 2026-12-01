"use client";
import { useRouter } from "next/navigation";
import { ProductCard, type ProductCardData } from "@/components/ui/ProductCard";
import { useShop } from "@/components/providers/ShopProvider";
import { useToast } from "@/components/ui/Toast";

export type ShopCard = ProductCardData & { maxPerOrder: number; brandName: string };

/** ProductCard wired to the browser cart and wishlist. Variant products send the shopper to the product page. */
export function ShopProductCard({ product, priority, className }: { product: ShopCard; priority?: boolean; className?: string }) {
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useShop();
  const { toast } = useToast();
  const router = useRouter();
  const p = product;
  const hasVariants = p.variants.length > 0;

  const onAdd = () => {
    if (hasVariants) {
      router.push(`/products/${p.slug}`);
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
    <ProductCard
      product={p}
      priority={priority}
      className={className}
      wishlisted={isWishlisted(p.slug)}
      onToggleWishlist={() => {
        const now = toggleWishlist(p.slug);
        toast({ tone: "success", title: now ? "Saved to wishlist" : "Removed from wishlist", body: p.name });
      }}
      onAdd={onAdd}
    />
  );
}
