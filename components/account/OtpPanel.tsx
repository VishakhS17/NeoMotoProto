"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MailCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useNow } from "@/components/checkout/FakeGateway";
import { OTP_RESEND_MS, issueOtp, otpStore, verifyOtp } from "@/lib/auth";
import { cn } from "@/lib/format";

/**
 * U1 email OTP entry. The code is "emailed" to the demo outbox and also shown on screen, because there
 * is no mail server in the prototype. 5-minute expiry, 30-second resend, 3 wrong tries.
 */
export function OtpPanel({ email, purpose, onVerified, onBack }: { email: string; purpose: "signup" | "login" | "reset"; onVerified: () => void; onBack: () => void }) {
  const otp = otpStore.useValue();
  const now = useNow();
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const resendIn = otp ? Math.max(0, otp.sentAt + OTP_RESEND_MS - now) : 0;
  const expiresIn = otp ? Math.max(0, otp.expiresAt - now) : 0;

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const r = verifyOtp(email, code);
    if (r.ok) return onVerified();
    setErr(r.reason);
    setLocked(!!r.locked);
    setCode("");
  };

  return (
    <div data-testid="otp-panel">
      <p className="text-sm text-ink-2">We sent a 6-digit code to <b className="text-ink">{email}</b>. <button type="button" onClick={onBack} className="font-semibold text-brand hover:underline">Change</button></p>
      {otp && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-md border border-dashed border-info/40 bg-info-tint/60 px-3 py-2.5 text-sm" data-testid="otp-demo">
          <span className="flex items-center gap-2 text-info"><MailCheck className="size-4" /> Demo inbox: your code is</span>
          <span className="nums font-display text-lg font-bold tracking-[0.2em] text-ink" data-testid="otp-code">{otp.code}</span>
        </div>
      )}
      <form onSubmit={submit} className="mt-4">
        <label htmlFor="otp" className="mb-1 block text-sm font-semibold">Enter code</label>
        <input
          ref={input}
          id="otp"
          value={code}
          disabled={locked}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "").slice(0, 6);
            setCode(v);
            setErr(null);
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-invalid={!!err}
          aria-describedby="otp-msg"
          className={cn("nums h-13 w-full rounded-md border bg-surface px-4 text-center font-display text-2xl tracking-[0.5em]", err ? "border-danger" : "border-line-strong")}
          placeholder="••••••"
        />
        <div id="otp-msg" aria-live="polite" className="mt-1.5 min-h-5 text-xs">
          {err ? <span className="font-semibold text-danger">{err}</span> : expiresIn > 0 ? <span className="nums text-ink-3">Expires in {Math.ceil(expiresIn / 60000)} min</span> : null}
        </div>
        <Button type="submit" size="lg" className="mt-2 w-full" disabled={code.length !== 6 || locked}>Verify</Button>
      </form>
      <div className="mt-3 flex items-center justify-between text-sm">
        <button type="button" disabled={resendIn > 0} onClick={() => { issueOtp(email, purpose); setErr(null); setLocked(false); setCode(""); }} className="font-semibold text-brand hover:underline disabled:text-ink-3 disabled:no-underline" data-testid="otp-resend">
          {resendIn > 0 ? <span className="nums">Resend in {Math.ceil(resendIn / 1000)}s</span> : "Resend code"}
        </button>
        <Link href="/demo/outbox" className="text-xs text-ink-3 hover:text-brand">Open demo outbox <Badge tone="demo" className="ml-1">Demo</Badge></Link>
      </div>
    </div>
  );
}
