import type { Metadata } from "next";
import { getAdminData } from "@/lib/data";
import { RolesAdmin } from "@/components/admin/People";

export const metadata: Metadata = { title: "Staff and roles" };

export default async function Page() {
  const d = await getAdminData();
  return <RolesAdmin roles={d.roles} staff={d.staff} />;
}
