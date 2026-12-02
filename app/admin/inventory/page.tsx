import type { Metadata } from "next";
import { getAdminProducts } from "@/lib/admin-data";
import { InventoryAdmin } from "@/components/admin/Catalogue";

export const metadata: Metadata = { title: "Inventory" };

export default async function Page() {
  const { products } = await getAdminProducts();
  return <InventoryAdmin products={products} />;
}
