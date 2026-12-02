import type { Metadata } from "next";
import { getDemoCustomers } from "@/lib/account-data";
import { AuthLayout } from "@/components/account/AuthLayout";
import { ForgotForm } from "@/components/account/AuthForms";

export const metadata: Metadata = { title: "Reset your password" };

export default async function Page() {
  const users = await getDemoCustomers();
  return (
    <AuthLayout title="Reset your password" intro="We'll email a code to the address on your account.">
      <ForgotForm users={users} />
    </AuthLayout>
  );
}
