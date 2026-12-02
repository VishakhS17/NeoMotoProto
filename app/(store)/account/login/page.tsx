import type { Metadata } from "next";
import { getDemoCustomers } from "@/lib/account-data";
import { AuthLayout } from "@/components/account/AuthLayout";
import { LoginForm } from "@/components/account/AuthForms";

export const metadata: Metadata = { title: "Sign in" };

const safeNext = (n?: string) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "/account");

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, users] = await Promise.all([searchParams, getDemoCustomers()]);
  return (
    <AuthLayout title="Sign in" intro="Use a one-time email code, your password, or Google.">
      <LoginForm users={users} next={safeNext(next)} />
    </AuthLayout>
  );
}
