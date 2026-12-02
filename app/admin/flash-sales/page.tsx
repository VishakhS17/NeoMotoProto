import type { Metadata } from "next";
import { getFlashSales } from "@/lib/data";
import { FlashSalesAdmin } from "@/components/admin/Marketing";

export const metadata: Metadata = { title: "Flash sales" };

export default async function Page() {
  return <FlashSalesAdmin sales={await getFlashSales()} />;
}
