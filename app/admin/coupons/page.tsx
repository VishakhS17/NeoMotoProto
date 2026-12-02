import type { Metadata } from "next";
import { getCoupons } from "@/lib/data";
import { CouponsAdmin } from "@/components/admin/Marketing";

export const metadata: Metadata = { title: "Coupons" };

export default async function Page() {
  return <CouponsAdmin coupons={await getCoupons()} />;
}
