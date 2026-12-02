import type { Metadata } from "next";
import { FailureScenarios } from "@/components/demo/FailureScenarios";

export const metadata: Metadata = { title: "Failure scenarios (demo)" };

export default function Page() {
  return <FailureScenarios />;
}
