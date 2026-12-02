import type { Metadata } from "next";
import { getAdminData } from "@/lib/data";
import { CustomersAdmin } from "@/components/admin/People";

export const metadata: Metadata = { title: "Customers" };

export default async function Page() {
  return <CustomersAdmin customers={(await getAdminData()).customers} />;
}
