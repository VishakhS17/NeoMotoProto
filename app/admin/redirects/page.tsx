import type { Metadata } from "next";
import { getAdminData } from "@/lib/data";
import { RedirectsAdmin } from "@/components/admin/Tools";

export const metadata: Metadata = { title: "SEO redirects" };

export default async function Page() {
  return <RedirectsAdmin initial={(await getAdminData()).redirects} />;
}
