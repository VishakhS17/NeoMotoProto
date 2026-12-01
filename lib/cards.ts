// Trim a Product down to what a product card needs before it crosses to the client.
import type { Brand, Product } from "@/lib/types";
import type { ShopCard } from "@/components/shop/ShopProductCard";

export function toCard(p: Product, brands: Brand[]): ShopCard {
  return {
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    brandName: brands.find((b) => b.slug === p.brand)?.name ?? p.brand,
    price: p.price,
    salePrice: p.salePrice,
    images: p.images.slice(0, 1),
    ribbon: p.ribbon,
    stock: p.stock,
    rating: p.rating,
    reviews: p.reviews.map((r) => ({ ...r, body: "", title: "" })),
    isPlaceholder: p.isPlaceholder,
    variants: p.variants,
    maxPerOrder: p.maxPerOrder,
  };
}
