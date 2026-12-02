import type { Metadata } from "next";
import { Outbox } from "@/components/demo/Outbox";

export const metadata: Metadata = { title: "Demo email outbox" };

export default function Page() {
  return <Outbox />;
}
