import type { Metadata } from "next";
import { getBrands, getCollections, getProducts, getSettings } from "@/lib/data";
import { WholesaleLanding, type ProgrammeItem } from "@/components/wholesale/WholesaleLanding";

export const metadata: Metadata = {
  title: "Wholesale and trade accounts",
  description: "Tier pricing, lifted order limits and B2B GST invoices for workshops, dealers and builders.",
};

export default async function WholesalePage() {
  const [products, brands, collections, settings] = await Promise.all([getProducts(), getBrands(), getCollections(), getSettings()]);
  const items: ProgrammeItem[] = products
    .filter((p) => p.wholesale)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      brandName: brands.find((b) => b.slug === p.brand)?.name ?? p.brand,
      collectionName: collections.find((c) => c.slug === p.collection)?.name ?? p.collection,
      image: p.images[0],
      retailInr: p.salePrice && p.salePrice < p.price ? p.salePrice : p.price,
      moq: p.wholesale!.moq,
      tiers: p.wholesale!.tiers,
    }));
  return <WholesaleLanding items={items} minOrderInr={settings.wholesale.minOrderInr} />;
}
