import type { Metadata } from "next";
import { getAdminData, getProducts } from "@/lib/data";
import { ReviewsAdmin } from "@/components/admin/Marketing";

export const metadata: Metadata = { title: "Reviews" };

export default async function Page() {
  const [d, products] = await Promise.all([getAdminData(), getProducts()]);
  return <ReviewsAdmin queue={d.reviewQueue} productNames={Object.fromEntries(products.map((p) => [p.slug, p.name]))} />;
}
