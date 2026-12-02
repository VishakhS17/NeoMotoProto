"use client";
// U1 demo accounts. Everything is local to this browser: no auth server, no SMS. Email OTPs are shown
// on screen and copied to the demo outbox. Passwords are stored only in localStorage, obfuscated, and
// are demo values; never use a real password here.
import { createLocalStore } from "@/lib/local-store";
import { sendDemoMail, tradeStore } from "@/lib/demo-stores";
import type { Address } from "@/lib/types";

export type Account = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  pw: string | null; // "demo:" + base64; prototype only
  methods: ("email-otp" | "password" | "google")[];
  marketing: boolean;
  createdAt: string;
  birthday?: string;
  bike?: string;
  demoUser?: string; // id from data/users.json when signed in as a seeded demo user
};

export type Session = { accountId: string; via: "email-otp" | "password" | "google" | "guest-setup"; at: string } | null;

export const accountsStore = createLocalStore<Account[]>("nm_accounts", []);
export const sessionStore = createLocalStore<Session>("nm_session", null);
export const addressStore = createLocalStore<Record<string, Address[]>>("nm_addresses", {});

type Otp = { target: string; code: string; purpose: "signup" | "login" | "reset"; expiresAt: number; attempts: number; sentAt: number } | null;
export const otpStore = createLocalStore<Otp>("nm_otp", null);

export const OTP_TTL_MS = 5 * 60 * 1000;
export const OTP_RESEND_MS = 30 * 1000;
export const OTP_MAX_ATTEMPTS = 3;

export const encodePw = (pw: string) => "demo:" + btoa(unescape(encodeURIComponent(pw)));
export const normEmail = (e: string) => e.trim().toLowerCase();
export const normPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length === 12 && d.startsWith("91") ? d.slice(2) : d.slice(-10);
};
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
export const validPhone = (p: string) => /^[6-9]\d{9}$/.test(normPhone(p));

export function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3; label: string } {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  if (pw.length < 8) return { score: 0, label: "Too short (8+ characters)" };
  return { score: s as 1 | 2 | 3, label: ["", "Okay", "Good", "Strong"][s] };
}

export function findAccount(idOrContact: string): Account | null {
  const all = accountsStore.read();
  const v = idOrContact.trim();
  if (validEmail(v)) return all.find((a) => a.email === normEmail(v)) ?? null;
  if (/\d/.test(v) && normPhone(v).length === 10) return all.find((a) => a.phone === normPhone(v)) ?? null;
  return all.find((a) => a.id === v) ?? null;
}

export function upsertAccount(a: Account) {
  accountsStore.set((prev) => [a, ...prev.filter((x) => x.id !== a.id)]);
}

export function newAccount(p: Partial<Account> & { name: string }): Account {
  return {
    id: `acc-${Date.now().toString(36)}`,
    email: null,
    phone: null,
    pw: null,
    methods: [],
    marketing: false,
    createdAt: new Date().toISOString(),
    ...p,
  };
}

export function signIn(a: Account, via: NonNullable<Session>["via"]) {
  sessionStore.set({ accountId: a.id, via, at: new Date().toISOString() });
}

export function signOut() {
  const s = sessionStore.read();
  const acc = s ? accountsStore.read().find((a) => a.id === s.accountId) : null;
  // The seeded trade user's trade account belongs to that sign-in; a trade account applied for on /wholesale stays.
  if (acc?.demoUser === "u-demo-trade" && tradeStore.read()?.email === acc.email && !tradeStore.read()?.appliedAt) tradeStore.set(null);
  sessionStore.set(null);
}

export function useSession(): { session: Session; account: Account | null } {
  const session = sessionStore.useValue();
  const accounts = accountsStore.useValue();
  const account = session ? accounts.find((a) => a.id === session.accountId) ?? null : null;
  return { session, account };
}

/** Creates an OTP, "sends" it to the demo outbox and returns the code so the UI can show it. */
export function issueOtp(target: string, purpose: NonNullable<Otp>["purpose"]): string {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const now = Date.now();
  otpStore.set({ target: normEmail(target), code, purpose, expiresAt: now + OTP_TTL_MS, attempts: 0, sentAt: now });
  const what = purpose === "reset" ? "reset your password" : purpose === "signup" ? "create your account" : "sign in";
  sendDemoMail({
    type: "otp",
    to: normEmail(target),
    subject: `${code} is your Neomoto code`,
    body: `Use ${code} to ${what}. It expires in 5 minutes.\n\nIf you didn't ask for this, you can ignore this email. Neomoto will never ask you for this code on a call.`,
  });
  return code;
}

export function verifyOtp(target: string, code: string): { ok: true } | { ok: false; reason: string; locked?: boolean } {
  const o = otpStore.read();
  if (!o || o.target !== normEmail(target)) return { ok: false, reason: "Request a new code first." };
  if (Date.now() > o.expiresAt) return { ok: false, reason: "That code has expired. Send a new one." };
  if (o.attempts >= OTP_MAX_ATTEMPTS) return { ok: false, reason: "Too many wrong tries. Send a new code.", locked: true };
  if (code.trim() !== o.code) {
    const attempts = o.attempts + 1;
    otpStore.set({ ...o, attempts });
    const left = OTP_MAX_ATTEMPTS - attempts;
    return left > 0 ? { ok: false, reason: `Wrong code. ${left} ${left === 1 ? "try" : "tries"} left.` } : { ok: false, reason: "Too many wrong tries. Send a new code.", locked: true };
  }
  otpStore.set(null);
  return { ok: true };
}

export function welcomeMail(a: Account) {
  if (!a.email) return;
  sendDemoMail({
    type: "account",
    to: a.email,
    subject: "Welcome to Neomoto",
    link: { label: "Go to your account", href: "/account" },
    body: `Hi ${a.name.split(" ")[0]},\n\nYour Neomoto account is ready. Track orders, save addresses and keep a wishlist of parts for your next build.\n\nRide safe.`,
  });
}
