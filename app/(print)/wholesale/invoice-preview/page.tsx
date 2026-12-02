import type { Metadata } from "next";
import { B2BInvoicePreview } from "@/components/wholesale/B2BInvoicePreview";

export const metadata: Metadata = { title: "B2B invoice preview" };

export default function Page() {
  return <B2BInvoicePreview />;
}
