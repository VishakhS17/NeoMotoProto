import type { Metadata } from "next";
import { getAdminProducts } from "@/lib/admin-data";
import { ProductsAdmin } from "@/components/admin/Catalogue";

export const metadata: Metadata = { title: "Products" };

export default async function Page() {
  const { products, collections } = await getAdminProducts();
  return <ProductsAdmin products={products} collections={collections} />;
}
