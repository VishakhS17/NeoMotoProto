"use client";
import Link from "next/link";
import { useState } from "react";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";
import { Skeleton } from "@/components/ui/Skeleton";
import { validEmail } from "@/lib/auth";
import { AuthLayout } from "./AuthLayout";
import { GuestPasswordSetup } from "./GuestPasswordSetup";

/** U1 guest password setup as its own page (linked from guest order emails). */
export function SetPasswordPage({ email: initialEmail, name }: { email: string; name: string }) {
  const hydrated = useHydrated();
  const [email, setEmail] = useState(initialEmail);
  const [confirmed, setConfirmed] = useState(validEmail(initialEmail));
  return (
    <AuthLayout title="Save your details" intro={<>Ordered as a guest? Set a password and your orders appear in your account. <Link href="/account/login" className="font-semibold text-brand underline">Already have one?</Link></>}>
      {!hydrated ? (
        <Skeleton className="h-64" />
      ) : confirmed ? (
        <GuestPasswordSetup email={email.trim().toLowerCase()} name={name || email.split("@")[0]} compact />
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (validEmail(email)) setConfirmed(true); }} className="space-y-4 rounded-lg border border-line bg-surface p-5">
          <Field id="sp-email" label="Email you used at checkout"><TextInput id="sp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
          <Button type="submit" size="lg" className="w-full">Continue</Button>
        </form>
      )}
    </AuthLayout>
  );
}
