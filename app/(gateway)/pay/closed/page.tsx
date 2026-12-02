import type { Metadata } from "next";
import { TabClosed } from "@/components/checkout/FakeGateway";

export const metadata: Metadata = { title: "Tab closed (simulated)" };

export default async function Page({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  return <TabClosed id={order ?? ""} />;
}
