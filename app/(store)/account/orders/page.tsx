import type { Metadata } from "next";
import { AccountOrders } from "@/components/account/AccountPages";

export const metadata: Metadata = { title: "Your orders" };

export default function Page() {
  return <AccountOrders />;
}
