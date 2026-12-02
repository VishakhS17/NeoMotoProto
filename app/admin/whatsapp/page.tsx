import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { WhatsAppAdmin } from "@/components/admin/Settings";

export const metadata: Metadata = { title: "WhatsApp" };

export default async function Page() {
  const s = await getSettings();
  return <WhatsAppAdmin template={s.whatsapp.productTemplate} topics={s.whatsapp.contactTopics} />;
}
