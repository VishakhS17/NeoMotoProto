import "server-only";
// Server-side shaping of catalogue data for the admin screens. Reads only through lib/data.ts.
import { getBrands, getCollections, getProducts } from "@/lib/data";
import type { AdminProduct } from "@/components/admin/Catalogue";

export async function getAdminProducts(): Promise<{ products: AdminProduct[]; collections: { slug: string; name: string }[] }> {
  const [products, brands, collections] = await Promise.all([getProducts(), getBrands(), getCollections()]);
  return {
    collections: collections.map((c) => ({ slug: c.slug, name: c.name })),
    products: products.map((p) => ({
      slug: p.slug,
      name: p.name,
      brand: brands.find((b) => b.slug === p.brand)?.name ?? p.brand,
      collection: collections.find((c) => c.slug === p.collection)?.name ?? p.collection,
      image: p.images[0],
      price: p.price,
      salePrice: p.salePrice,
      stock: p.stock,
      variants: p.variants.map((v) => ({ id: v.id, label: Object.values(v.options).join(" / "), stock: v.stock })),
      hsn: p.hsn,
      gstRate: p.gstRate,
      wholesale: !!p.wholesale,
      placeholder: p.isPlaceholder,
      reviews: p.reviews.length,
      rating: p.rating,
      weightGrams: p.weightGrams,
    })),
  };
}
