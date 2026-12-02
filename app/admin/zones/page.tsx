import type { Metadata } from "next";
import { ZonesAdmin } from "@/components/admin/Settings";

export const metadata: Metadata = { title: "Zones and currencies" };

export default function Page() {
  return <ZonesAdmin />;
}
