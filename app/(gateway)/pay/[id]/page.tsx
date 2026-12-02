import type { Metadata } from "next";
import { FakeGateway } from "@/components/checkout/FakeGateway";

export const metadata: Metadata = { title: "DemoPay · test payment" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FakeGateway id={id} />;
}
