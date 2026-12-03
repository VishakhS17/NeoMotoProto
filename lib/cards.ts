// Trim a Product down to what a product card (and its quick view) needs before it crosses to the client.
import type { Brand, Collection, Product } from "@/lib/types";
import type { ShopCard } from "@/components/shop/ShopProductCard";
import { partCode, percentOff } from "@/lib/format";
import { CURATED } from "@/lib/curated";

export function toCard(p: Product, brands: Brand[], collections?: Collection[]): ShopCard {
  return {
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    brandName: brands.find((b) => b.slug === p.brand)?.name ?? p.brand,
    partCode: partCode(p.collection, p.id),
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
    quick: {
      images: p.images.slice(0, 3),
      highlights: p.highlights.slice(0, 3),
      options: p.options,
      collectionName: collections?.find((c) => c.slug === p.collection)?.name ?? null,
      collection: p.collection,
    },
  };
}

export type ListingItem = ShopCard & {
  collection: string;
  createdAt: string;
  sets: string[];
  popularity: number;
  discount: number;
  terms: string;
};

/** Card plus the fields the listing filters and sorts on. Curated-collection membership is decided here, on the server. */
export function toListingItems(products: Product[], brands: Brand[], collections: Collection[]): ListingItem[] {
  // Popularity: reviews first, then rating (a stand-in for order counts until real data exists).
  const ranked = products
    .slice()
    .sort((a, b) => b.reviews.length - a.reviews.length || (b.rating ?? 0) - (a.rating ?? 0));
  const bestSellers = ranked.filter((x) => !x.isPlaceholder).slice(0, 10).map((x) => x.slug);
  return products.map((p) => {
    const card = toCard(p, brands, collections);
    const collName = collections.find((c) => c.slug === p.collection)?.name ?? p.collection;
    return {
      ...card,
      collection: p.collection,
      createdAt: p.createdAt,
      sets: CURATED.filter((c) => c.match(p, bestSellers)).map((c) => c.slug),
      popularity: products.length - ranked.indexOf(p),
      discount: percentOff(p.price, p.salePrice),
      terms: [p.name, card.brandName, collName, p.collection, ...p.tags, ...p.options.flatMap((o) => o.values)].join(" ").toLowerCase(),
    };
  });
}
