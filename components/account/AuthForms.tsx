"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Info, KeyRound, Mail, Phone } from "lucide-react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, TextInput } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/format";
import {
  encodePw,
  findAccount,
  issueOtp,
  newAccount,
  normEmail,
  normPhone,
  passwordStrength,
  signIn,
  upsertAccount,
  validEmail,
  validPhone,
  welcomeMail,
  type Account,
} from "@/lib/auth";
import { ensureDemoAccount, matchDemoUser, signInDemo, type DemoUserLite } from "@/lib/demo-accounts";
import { OtpPanel } from "./OtpPanel";
import { PasswordMeter } from "./PasswordMeter";

function Tabs2<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; icon: React.ComponentType<{ className?: string }> }[] }) {
  return (
    <div role="tablist" className="grid grid-cols-2 gap-1 rounded-lg bg-sunken p-1">
      {items.map((it) => {
        const I = it.icon;
        return (
          <button key={it.id} role="tab" type="button" aria-selected={value === it.id} onClick={() => onChange(it.id)} className={cn("flex h-10 items-center justify-center gap-1.5 rounded-md text-sm font-semibold", value === it.id ? "bg-surface text-ink shadow-sm" : "text-ink-2 hover:text-ink")}>
            <I className="size-4" /> {it.label}
          </button>
        );
      })}
    </div>
  );
}

export function PasswordInput({ id, value, onChange, autoComplete, invalid }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string; invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <TextInput id={id} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} invalid={invalid} className="pr-11" />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded text-ink-3 hover:text-ink">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function Divider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-ink-3"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
  );
}

/** Mock "Continue with Google": a clearly labelled demo account chooser. No Google service is contacted. */
export function GoogleMock({ users, onDone }: { users: DemoUserLite[]; onDone: () => void }) {
  const config = useCommerce();
  const [open, setOpen] = useState(false);
  const [other, setOther] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const rider = users.find((u) => u.id === "u-demo-rider");

  const useOther = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setErr("Enter your name.");
    if (!validEmail(email)) return setErr("Enter a valid email.");
    let a = findAccount(email);
    if (!a) {
      a = newAccount({ name: name.trim(), email: normEmail(email), methods: ["google"] });
      welcomeMail(a);
    } else if (!a.methods.includes("google")) a = { ...a, methods: [...a.methods, "google"] };
    upsertAccount(a);
    signIn(a, "google");
    onDone();
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} data-testid="google-mock" className="flex h-12 w-full items-center justify-center gap-2.5 rounded-md border border-line-strong bg-surface text-[0.9375rem] font-semibold text-ink hover:bg-sunken">
        <span aria-hidden className="grid size-6 place-items-center rounded-full border border-line-strong font-display text-sm font-bold">G</span>
        Continue with Google <Badge tone="demo">Mock</Badge>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Choose an account" size="sm">
        <p className="text-sm text-ink-2">to continue to <b>Neomoto</b></p>
        <p className="mt-2 rounded-md bg-info-tint px-3 py-2 text-xs text-info">Simulated sign-in. Google is not contacted and no Google data is used.</p>
        {!other ? (
          <ul className="mt-4 divide-y divide-line rounded-md border border-line">
            {rider && (
              <li>
                <button type="button" onClick={() => { signInDemo(rider, config, "google"); onDone(); }} className="flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-sunken" data-testid="google-rider">
                  <span className="grid size-9 place-items-center rounded-full bg-brand text-sm font-bold text-white">DR</span>
                  <span className="text-sm"><b className="block">{rider.name}</b><span className="text-ink-3">{rider.email}</span></span>
                </button>
              </li>
            )}
            <li>
              <button type="button" onClick={() => setOther(true)} className="flex w-full items-center gap-3 px-3 py-3 text-left text-sm font-semibold hover:bg-sunken">
                <span className="grid size-9 place-items-center rounded-full bg-sunken"><Mail className="size-4" /></span> Use another account
              </button>
            </li>
          </ul>
        ) : (
          <form onSubmit={useOther} className="mt-4 space-y-3">
            <Field id="g-name" label="Name"><TextInput id="g-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>
            <Field id="g-email" label="Email"><TextInput id="g-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
            {err && <p className="text-sm font-semibold text-danger" role="alert">{err}</p>}
            <Button type="submit" className="w-full">Continue</Button>
          </form>
        )}
      </Modal>
    </>
  );
}

function DemoAccounts({ users, onFill }: { users: DemoUserLite[]; onFill: (u: DemoUserLite) => void }) {
  const list = users;
  return (
    <div className="mt-6 rounded-lg border border-dashed border-info/40 bg-info-tint/40 p-4 text-sm">
      <p className="flex items-center gap-1.5 font-semibold text-info"><Info className="size-4" /> Demo accounts</p>
      <ul className="mt-2 space-y-1.5">
        {list.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-ink-2"><b className="text-ink">{u.email}</b> · password <span className="nums">{u.demoPassword}</span>{u.id === "u-demo-rider" ? " · has orders" : u.trade ? " · trade account" : u.addresses[0]?.country !== "IN" ? " · UK address" : ""}</span>
            <button type="button" onClick={() => onFill(u)} className="text-xs font-semibold text-brand hover:underline">Fill</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** U1 sign-in: email OTP, or email/phone + password, or the mock Google button. */
export function LoginForm({ users, next }: { users: DemoUserLite[]; next: string }) {
  const router = useRouter();
  const config = useCommerce();
  const [mode, setMode] = useState<"otp" | "password">("otp");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const done = () => router.push(next);

  const exists = (e: string) => !!findAccount(e) || !!matchDemoUser(users, e);

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validEmail(email)) return setErr("Enter a valid email address.");
    if (!exists(email)) return setErr("No account uses this email yet. Create one below, or check the spelling.");
    setErr(null);
    issueOtp(email, "login");
    setSent(true);
  };

  const onOtpOk = () => {
    const demo = matchDemoUser(users, email);
    if (demo) signInDemo(demo, config, "email-otp");
    else {
      const a = findAccount(email)!;
      if (!a.methods.includes("email-otp")) upsertAccount({ ...a, methods: [...a.methods, "email-otp"] });
      signIn(a, "email-otp");
    }
    done();
  };

  const passwordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const demo = matchDemoUser(users, id, pw);
    if (demo) {
      signInDemo(demo, config, "password");
      return done();
    }
    const a = findAccount(id);
    if (!a) return setErr(validEmail(id) || validPhone(id) ? "No account found with that email or phone." : "Enter your email or 10-digit mobile number.");
    if (!a.pw) return setErr("This account signs in with an email code or Google. Use those, or set a password with “Forgot password”.");
    if (a.pw !== encodePw(pw)) return setErr("Wrong password. Try again or reset it.");
    signIn(a, "password");
    done();
  };

  return (
    <div className="rounded-lg border border-line bg-surface p-5 md:p-6">
      <GoogleMock users={users} onDone={done} />
      <Divider />
      <Tabs2 value={mode} onChange={(m) => { setMode(m); setErr(null); }} items={[{ id: "otp", label: "Email code", icon: Mail }, { id: "password", label: "Password", icon: KeyRound }]} />
      <div className="mt-5">
        {mode === "otp" ? (
          sent ? (
            <OtpPanel email={email} purpose="login" onVerified={onOtpOk} onBack={() => setSent(false)} />
          ) : (
            <form onSubmit={sendCode} className="space-y-4">
              <Field id="li-email" label="Email" error={err} hint="We'll email you a 6-digit code. No password needed.">
                <TextInput id="li-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" invalid={!!err} />
              </Field>
              <Button type="submit" size="lg" className="w-full" data-testid="send-code">Send code</Button>
            </form>
          )
        ) : (
          <form onSubmit={passwordLogin} className="space-y-4">
            <Field id="li-id" label="Email or mobile number">
              <TextInput id="li-id" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" />
            </Field>
            <Field id="li-pw" label={<span className="flex w-full justify-between">Password <Link href="/account/forgot" className="font-normal text-brand hover:underline">Forgot password?</Link></span>}>
              <PasswordInput id="li-pw" value={pw} onChange={setPw} autoComplete="current-password" />
            </Field>
            {err && <p className="text-sm font-semibold text-danger" role="alert">{err}</p>}
            <Button type="submit" size="lg" className="w-full" data-testid="password-login">Sign in</Button>
          </form>
        )}
      </div>
      <p className="mt-5 text-center text-sm text-ink-2">New to Neomoto? <Link href={`/account/signup${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand hover:underline">Create an account</Link></p>
      <DemoAccounts users={users} onFill={(u) => { setMode("password"); setId(u.email); setPw(u.demoPassword); setErr(null); }} />
    </div>
  );
}

/** U1 sign-up: by email OTP, or by phone and password (no SMS OTP: excluded by the SOW). */
export function SignupForm({ users, next }: { users: DemoUserLite[]; next: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pw, setPw] = useState("");
  const [marketing, setMarketing] = useState(true);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const finish = (a: Account) => {
    upsertAccount(a);
    signIn(a, a.methods.includes("email-otp") ? "email-otp" : "password");
    welcomeMail(a);
    router.push(next === "/account" ? "/account?welcome=1" : next);
  };

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setErr("Enter your name.");
    if (!validEmail(email)) return setErr("Enter a valid email address.");
    if (findAccount(email) || matchDemoUser(users, email)) return setErr("An account already uses this email. Sign in instead.");
    setErr(null);
    issueOtp(email, "signup");
    setSent(true);
  };

  const phoneSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setErr("Enter your name.");
    if (!validPhone(phone)) return setErr("Enter a 10-digit Indian mobile number.");
    if (findAccount(phone) || matchDemoUser(users, phone)) return setErr("An account already uses this number. Sign in instead.");
    if (email && !validEmail(email)) return setErr("Check the email address, or leave it empty.");
    if (passwordStrength(pw).score === 0) return setErr("Choose a password of at least 8 characters.");
    finish(newAccount({ name: name.trim(), phone: normPhone(phone), email: email ? normEmail(email) : null, pw: encodePw(pw), methods: ["password"], marketing }));
  };

  return (
    <div className="rounded-lg border border-line bg-surface p-5 md:p-6">
      <Tabs2 value={mode} onChange={(m) => { setMode(m); setErr(null); setSent(false); }} items={[{ id: "email", label: "Email code", icon: Mail }, { id: "phone", label: "Phone + password", icon: Phone }]} />
      <div className="mt-5">
        {mode === "email" ? (
          sent ? (
            <OtpPanel email={email} purpose="signup" onBack={() => setSent(false)} onVerified={() => finish(newAccount({ name: name.trim(), email: normEmail(email), methods: ["email-otp"], marketing }))} />
          ) : (
            <form onSubmit={sendCode} className="space-y-4">
              <Field id="su-name" label="Full name"><TextInput id="su-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>
              <Field id="su-email" label="Email" hint="We'll send a code to verify it."><TextInput id="su-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
              <Checkbox id="su-mkt" checked={marketing} onChange={setMarketing}>Send me launches and rider offers</Checkbox>
              {err && <p className="text-sm font-semibold text-danger" role="alert">{err}</p>}
              <Button type="submit" size="lg" className="w-full" data-testid="signup-send">Send code</Button>
            </form>
          )
        ) : (
          <form onSubmit={phoneSignup} className="space-y-4">
            <Field id="su-name2" label="Full name"><TextInput id="su-name2" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>
            <Field id="su-phone" label="Mobile number" hint="Not verified by SMS in this build (SMS OTP is out of scope).">
              <div className="flex">
                <span className="nums inline-flex h-11 items-center rounded-l-md border border-r-0 border-line-strong bg-sunken px-3 text-sm text-ink-2">+91</span>
                <TextInput id="su-phone" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, "").slice(0, 12))} inputMode="tel" autoComplete="tel-national" className="nums rounded-l-none" />
              </div>
            </Field>
            <Field id="su-email2" label="Email" optional hint="For order confirmations and invoices."><TextInput id="su-email2" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
            <Field id="su-pw" label="Password">
              <PasswordInput id="su-pw" value={pw} onChange={setPw} autoComplete="new-password" />
              <PasswordMeter value={pw} />
            </Field>
            <Checkbox id="su-mkt2" checked={marketing} onChange={setMarketing}>Send me launches and rider offers</Checkbox>
            {err && <p className="text-sm font-semibold text-danger" role="alert">{err}</p>}
            <Button type="submit" size="lg" className="w-full" data-testid="signup-phone">Create account</Button>
          </form>
        )}
      </div>
      <Divider />
      <GoogleMock users={users} onDone={() => router.push(next)} />
      <p className="mt-5 text-center text-sm text-ink-2">Already have an account? <Link href="/account/login" className="font-semibold text-brand hover:underline">Sign in</Link></p>
      <p className="mt-3 text-center text-xs text-ink-3">Demo only: accounts and passwords stay in this browser. Don&apos;t use a real password.</p>
    </div>
  );
}

/** U1 forgot password: email → OTP → new password. */
export function ForgotForm({ users }: { users: DemoUserLite[] }) {
  const router = useRouter();
  const config = useCommerce();
  const [stage, setStage] = useState<"email" | "otp" | "new">("email");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validEmail(email)) return setErr("Enter the email on your account.");
    const demo = matchDemoUser(users, email);
    if (!findAccount(email) && !demo) return setErr("No account uses this email. Phone-only accounts can reset via WhatsApp support.");
    if (demo) ensureDemoAccount(demo, config); // create the local demo account before changing its password
    setErr(null);
    issueOtp(email, "reset");
    setStage("otp");
  };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordStrength(pw).score === 0) return setErr("Use at least 8 characters.");
    if (pw !== pw2) return setErr("The passwords don't match.");
    const a = findAccount(email);
    if (!a) return setErr("Account not found.");
    const next = { ...a, pw: encodePw(pw), methods: a.methods.includes("password") ? a.methods : [...a.methods, "password" as const] };
    upsertAccount(next);
    signIn(next, "password");
    router.push("/account?reset=1");
  };

  return (
    <div className="rounded-lg border border-line bg-surface p-5 md:p-6">
      {stage === "email" && (
        <form onSubmit={send} className="space-y-4">
          <Field id="fp-email" label="Email" error={err}><TextInput id="fp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" invalid={!!err} /></Field>
          <Button type="submit" size="lg" className="w-full">Send reset code</Button>
        </form>
      )}
      {stage === "otp" && <OtpPanel email={email} purpose="reset" onBack={() => setStage("email")} onVerified={() => setStage("new")} />}
      {stage === "new" && (
        <form onSubmit={save} className="space-y-4" data-testid="new-password">
          <Field id="fp-pw" label="New password"><PasswordInput id="fp-pw" value={pw} onChange={setPw} autoComplete="new-password" /><PasswordMeter value={pw} /></Field>
          <Field id="fp-pw2" label="Confirm new password"><PasswordInput id="fp-pw2" value={pw2} onChange={setPw2} autoComplete="new-password" /></Field>
          {err && <p className="text-sm font-semibold text-danger" role="alert">{err}</p>}
          <Button type="submit" size="lg" className="w-full">Save and sign in</Button>
        </form>
      )}
      <p className="mt-5 text-center text-sm text-ink-2"><Link href="/account/login" className="font-semibold text-brand hover:underline">Back to sign in</Link></p>
    </div>
  );
}
