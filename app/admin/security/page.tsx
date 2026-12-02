import type { Metadata } from "next";
import { SecurityAdmin } from "@/components/admin/People";

export const metadata: Metadata = { title: "Two-factor sign-in" };

export default function Page() {
  return <SecurityAdmin />;
}
