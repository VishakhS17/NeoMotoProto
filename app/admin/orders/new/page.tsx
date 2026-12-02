import type { Metadata } from "next";
import { getAdminData } from "@/lib/data";
import { ManualOrder } from "@/components/admin/ManualOrder";

export const metadata: Metadata = { title: "Manual order" };

export default async function Page() {
  const d = await getAdminData();
  return <ManualOrder customers={d.customers} />;
}
