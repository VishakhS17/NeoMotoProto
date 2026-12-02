"use client";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Field";
import { encodePw, findAccount, newAccount, passwordStrength, signIn, upsertAccount, useSession, welcomeMail } from "@/lib/auth";
import { PasswordMeter } from "./PasswordMeter";

/** U1 guest password setup: one step from a guest order to an account (orders link by email). */
export function GuestPasswordSetup({ email, name, compact = false }: { email: string; name: string; compact?: boolean }) {
  const { account } = useSession();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const existing = findAccount(email);

  if (done || (account && account.email === email))
    return (
      <div className="flex items-start gap-3 rounded-lg border border-success/30 bg-success-tint p-4 text-sm" data-testid="guest-setup-done">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
        <p>You&apos;re signed in as <b>{email}</b>. This order and future ones are in <Link href="/account/orders" className="font-semibold text-brand underline">your account</Link>.</p>
      </div>
    );

  if (existing)
    return (
      <div className="rounded-lg border border-line bg-surface p-4 text-sm">
        <p className="font-semibold">You already have an account with {email}</p>
        <p className="mt-1 text-ink-2"><Link href="/account/login" className="font-semibold text-brand underline">Sign in</Link> to see this order next to your others.</p>
      </div>
    );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordStrength(pw).score === 0) return setErr("Use at least 8 characters.");
    if (pw !== pw2) return setErr("The passwords don't match.");
    const a = newAccount({ name, email, pw: encodePw(pw), methods: ["password"] });
    upsertAccount(a);
    signIn(a, "guest-setup");
    welcomeMail(a);
    setDone(true);
  };

  return (
    <form onSubmit={submit} className="rounded-lg border border-line bg-surface p-5" data-testid="guest-setup">
      <p className="flex items-center gap-2 font-semibold"><UserPlus className="size-5 text-brand" /> Save your details for next time</p>
      <p className="mt-1 text-sm text-ink-2">Set a password for <b>{email}</b> to track this order, reorder parts and check out faster.</p>
      <div className={compact ? "mt-4 space-y-3" : "mt-4 grid gap-3 sm:grid-cols-2"}>
        <Field id="gs-pw" label="Password">
          <TextInput id="gs-pw" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        </Field>
        <Field id="gs-pw2" label="Confirm password">
          <TextInput id="gs-pw2" type="password" autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} />
        </Field>
      </div>
      <PasswordMeter value={pw} />
      {err && <p className="mt-2 text-sm font-semibold text-danger" role="alert">{err}</p>}
      <Button type="submit" className="mt-4">Create my account</Button>
      <p className="mt-2 text-xs text-ink-3">Demo only: the password stays in this browser. Don&apos;t use a real one.</p>
    </form>
  );
}
