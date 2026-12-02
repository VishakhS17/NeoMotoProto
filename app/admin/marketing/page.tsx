import type { Metadata } from "next";
import { getAdminData } from "@/lib/data";
import { HomepageAdmin } from "@/components/admin/Marketing";

export const metadata: Metadata = { title: "Homepage" };

export default async function Page() {
  return <HomepageAdmin home={(await getAdminData()).homepage} />;
}
