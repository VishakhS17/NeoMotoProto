import type { Metadata } from "next";
import { AccountHome } from "@/components/account/AccountPages";

export const metadata: Metadata = { title: "Your account" };

export default async function Page({ searchParams }: { searchParams: Promise<{ welcome?: string; reset?: string }> }) {
  const sp = await searchParams;
  const notice = sp.welcome ? "Welcome to Neomoto. Your account is ready." : sp.reset ? "Password updated. You're signed in." : undefined;
  return <AccountHome notice={notice} />;
}
