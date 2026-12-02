import type { Metadata } from "next";
import { SetPasswordPage } from "@/components/account/SetPasswordPage";

export const metadata: Metadata = { title: "Set a password" };

export default async function Page({ searchParams }: { searchParams: Promise<{ email?: string; name?: string }> }) {
  const { email, name } = await searchParams;
  return <SetPasswordPage email={email ?? ""} name={name ?? ""} />;
}
