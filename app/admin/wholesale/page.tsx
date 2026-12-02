import type { Metadata } from "next";
import { getAdminData, getProducts, getSettings } from "@/lib/data";
import { WholesaleAdmin } from "@/components/admin/WholesaleAdmin";

export const metadata: Metadata = { title: "Wholesale" };

export default async function Page() {
  const [d, products, settings] = await Promise.all([getAdminData(), getProducts(), getSettings()]);
  const tiered = products
    .filter((p) => p.wholesale)
    .map((p) => ({ slug: p.slug, name: p.name, retail: p.salePrice && p.salePrice < p.price ? p.salePrice : p.price, moq: p.wholesale!.moq, tiers: p.wholesale!.tiers }));
  return <WholesaleAdmin data={d.trade} products={tiered} minOrderInr={settings.wholesale.minOrderInr} />;
}
