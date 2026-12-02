import type { Metadata } from "next";
import { EmiAdmin } from "@/components/admin/Settings";

export const metadata: Metadata = { title: "EMI and Pay Later" };

export default function Page() {
  return <EmiAdmin />;
}
