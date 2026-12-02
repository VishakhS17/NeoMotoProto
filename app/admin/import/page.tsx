import type { Metadata } from "next";
import { getAdminData } from "@/lib/data";
import { ImportWizard } from "@/components/admin/Tools";

export const metadata: Metadata = { title: "Catalogue import" };

export default async function Page() {
  return <ImportWizard sample={(await getAdminData()).importSample} />;
}
