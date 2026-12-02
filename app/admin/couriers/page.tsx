import type { Metadata } from "next";
import { CouriersAdmin } from "@/components/admin/Settings";

export const metadata: Metadata = { title: "Couriers" };

export default function Page() {
  return <CouriersAdmin />;
}
