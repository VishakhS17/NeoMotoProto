import type { Metadata } from "next";
import { getAdminData } from "@/lib/data";
import { Dashboard } from "@/components/admin/Dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Page() {
  const d = await getAdminData();
  return <Dashboard data={{ kpiHistory: d.kpiHistory, reviewQueue: d.reviewQueue, trade: d.trade }} />;
}
