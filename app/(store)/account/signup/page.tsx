import type { Metadata } from "next";
import { getDemoCustomers } from "@/lib/account-data";
import { AuthLayout } from "@/components/account/AuthLayout";
import { SignupForm } from "@/components/account/AuthForms";

export const metadata: Metadata = { title: "Create an account" };

const safeNext = (n?: string) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "/account");

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, users] = await Promise.all([searchParams, getDemoCustomers()]);
  return (
    <AuthLayout title="Create your account" intro="Sign up with an email code, or with your phone and a password.">
      <SignupForm users={users} next={safeNext(next)} />
    </AuthLayout>
  );
}
