"use client";
import { useState } from "react";
import { Copy, KeyRound, ShieldCheck, Smartphone, UserPlus } from "lucide-react";
import { useHydrated } from "@/components/providers/CommerceProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { accountsStore } from "@/lib/auth";
import { ordersStore } from "@/lib/orders";
import type { AdminData } from "@/lib/data";
import { cn } from "@/lib/format";
import { AdminHeader, Card, DemoNote, Stat, Toggle, field, inr, tbl } from "./ui";

// ---------------- Customers ----------------
export function CustomersAdmin({ customers }: { customers: AdminData["customers"] }) {
  const hydrated = useHydrated();
  const accounts = accountsStore.useValue();
  const orders = ordersStore.useValue();
  const [seg, setSeg] = useState("All");
  const [q, setQ] = useState("");
  // Accounts created in this browser's demo store, shown above the mock customer list.
  const local = hydrated
    ? accounts.map((a) => {
        const mine = orders.filter((o) => o.email === a.email);
        return { id: a.id, name: a.name, email: a.email ?? a.phone ?? "—", city: mine[0]?.address.city ?? "—", segment: "This browser", orders: mine.length, spentInr: mine.reduce((n, o) => n + o.totals.total, 0), since: a.createdAt.slice(0, 10), marketing: a.marketing, lastOrder: mine[0]?.createdAt.slice(0, 10) ?? "—" };
      })
    : [];
  const all = [...local, ...customers];
  const shown = all.filter((c) => (seg === "All" || c.segment === seg) && (!q || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(q.toLowerCase())));
  return (
    <div>
      <AdminHeader eyebrow="Sales" title="Customers" description="Mock customers plus any account created in this browser. Emails use example.com; there is no real customer data in the prototype." />
      <div className="mb-4 grid grid-cols-4 gap-4">
        <Stat label="Customers" value={all.length} />
        <Stat label="Trade accounts" value={all.filter((c) => c.segment === "Trade").length} />
        <Stat label="International" value={all.filter((c) => c.segment === "International").length} />
        <Stat label="Marketing opt-in" value={`${Math.round((all.filter((c) => c.marketing).length / Math.max(1, all.length)) * 100)}%`} />
      </div>
      <Card bodyClass="p-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
          {["All", "Retail", "Trade", "International", "This browser"].map((s) => (
            <button key={s} type="button" aria-pressed={seg === s} onClick={() => setSeg(s)} className={cn("rounded-full border px-3 py-1 text-sm", seg === s ? "border-ink bg-ink text-white" : "border-line text-ink-2")}>{s}</button>
          ))}
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, city" aria-label="Search customers" className={cn(field, "ml-auto w-64")} />
        </div>
        <table className={tbl.table} data-testid="admin-customers">
          <thead className={tbl.thead}><tr><th className={tbl.th}>Customer</th><th className={tbl.th}>City</th><th className={tbl.th}>Segment</th><th className={`${tbl.th} text-right`}>Orders</th><th className={`${tbl.th} text-right`}>Spent</th><th className={tbl.th}>Customer since</th><th className={tbl.th}>Last order</th><th className={tbl.th}>Offers</th></tr></thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c.id} className={tbl.tr}>
                <td className={tbl.td}><span className="font-semibold">{c.name}</span><span className="block text-xs text-ink-3">{c.email}</span></td>
                <td className={`${tbl.td} text-ink-2`}>{c.city}</td>
                <td className={tbl.td}><Badge tone={c.segment === "Trade" ? "info" : c.segment === "International" ? "neutral" : c.segment === "This browser" ? "demo" : "bestseller"}>{c.segment}</Badge></td>
                <td className={`${tbl.td} text-right`}>{c.orders}</td>
                <td className={`${tbl.td} text-right font-semibold`}>{inr(c.spentInr)}</td>
                <td className={`${tbl.td} text-ink-2`}>{c.since}</td>
                <td className={`${tbl.td} text-ink-2`}>{c.lastOrder}</td>
                <td className={tbl.td}>{c.marketing ? <Badge tone="success">Opted in</Badge> : <span className="text-xs text-ink-3">No</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ---------------- Staff and roles ----------------
const LEVELS = ["none", "view", "edit", "full"] as const;
const LEVEL_TONE: Record<string, string> = { none: "bg-sunken text-ink-3", view: "bg-info-tint text-info", edit: "bg-warning-tint text-warning", full: "bg-success-tint text-success" };

export function RolesAdmin({ roles, staff }: { roles: AdminData["roles"]; staff: AdminData["staff"] }) {
  const { toast } = useToast();
  const [matrix, setMatrix] = useState(roles);
  const areas = Object.keys(roles[0].permissions) as (keyof (typeof roles)[number]["permissions"])[];
  const cycle = (ri: number, a: (typeof areas)[number]) =>
    setMatrix((m) => m.map((r, i) => (i !== ri || r.id === "owner" ? r : { ...r, permissions: { ...r.permissions, [a]: LEVELS[(LEVELS.indexOf(r.permissions[a] as (typeof LEVELS)[number]) + 1) % LEVELS.length] } })));
  return (
    <div>
      <AdminHeader eyebrow="Settings" title="Staff and roles" description="Who can do what. Click a cell to change a permission (Owner is fixed). Use “Viewing as” in the top bar to see the admin as each role." actions={<Button size="sm" onClick={() => toast({ tone: "info", title: "Invite sent (demo)", body: "Nothing is emailed in the prototype." })}><UserPlus className="size-4" /> Invite staff</Button>} />
      <Card title="Permissions" bodyClass="p-0">
        <table className={tbl.table} data-testid="roles-matrix">
          <thead className={tbl.thead}><tr><th className={tbl.th}>Role</th>{areas.map((a) => <th key={a} className={`${tbl.th} text-center capitalize`}>{a}</th>)}</tr></thead>
          <tbody>
            {matrix.map((r, ri) => (
              <tr key={r.id} className={tbl.tr}>
                <td className={tbl.td}><span className="font-semibold">{r.name}</span><span className="block max-w-[260px] text-xs text-ink-3">{r.description}</span></td>
                {areas.map((a) => (
                  <td key={a} className={`${tbl.td} text-center`}>
                    <button type="button" onClick={() => cycle(ri, a)} disabled={r.id === "owner"} className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", LEVEL_TONE[r.permissions[a]], r.id !== "owner" && "hover:ring-2 hover:ring-line-strong")} aria-label={`${r.name} ${a}: ${r.permissions[a]}`}>
                      {r.permissions[a]}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card title="Staff" className="mt-4" bodyClass="p-0">
        <table className={tbl.table}>
          <thead className={tbl.thead}><tr><th className={tbl.th}>Name</th><th className={tbl.th}>Role</th><th className={tbl.th}>Two-factor</th><th className={tbl.th}>Last active</th></tr></thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.email} className={tbl.tr}>
                <td className={tbl.td}><span className="font-semibold">{s.name}</span><span className="block text-xs text-ink-3">{s.email}</span></td>
                <td className={`${tbl.td} capitalize`}>{s.role}</td>
                <td className={tbl.td}>{s.twoFactor ? <Badge tone="success">On</Badge> : <Badge tone="warning">Off · reminder sent</Badge>}</td>
                <td className={`${tbl.td} text-ink-2`}>{new Date(s.lastActive).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

// ---------------- Two-factor setup ----------------
const SECRET = "NEOM OTOD EMO2 FA7K Q4XP";

/** A fake QR pattern (deterministic squares). It encodes nothing and is labelled as a demo. */
function FakeQr() {
  const cells: boolean[] = [];
  let seed = 7;
  for (let i = 0; i < 21 * 21; i++) { seed = (seed * 9301 + 49297) % 233280; cells.push(seed / 233280 > 0.52); }
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  return (
    <svg viewBox="0 0 21 21" className="size-44 rounded-md border border-line bg-white p-2" role="img" aria-label="Demo QR code (not scannable)">
      {cells.map((on, i) => {
        const x = i % 21, y = Math.floor(i / 21);
        if (finder(x, y)) {
          const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y;
          const ring = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4);
          return ring ? <rect key={i} x={x} y={y} width="1" height="1" fill="#1a1814" /> : null;
        }
        return on ? <rect key={i} x={x} y={y} width="1" height="1" fill="#1a1814" /> : null;
      })}
    </svg>
  );
}

export function SecurityAdmin() {
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [enforce, setEnforce] = useState(true);
  const [remember, setRemember] = useState(false);
  const backup = ["4821-7730", "1932-5064", "7716-2208", "3390-4471", "9025-6613", "5148-0937"];
  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) return setErr("Enter the 6-digit code from your authenticator app.");
    if (code === "000000") return setErr("That code didn't match. Codes change every 30 seconds; try the current one.");
    setErr(null);
    setStep(3);
  };
  return (
    <div>
      <AdminHeader eyebrow="Settings" title="Two-factor sign-in" description="Staff sign in with a password plus a 6-digit code from an authenticator app. Simulated: any 6 digits except 000000 work." />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_360px]">
        <Card title={<span className="flex items-center gap-2"><Smartphone className="size-4 text-brand" /> Set up your authenticator</span>}>
          <ol className="mb-5 flex gap-2 text-sm">
            {["Scan", "Verify", "Backup codes"].map((s, i) => (
              <li key={s} className={cn("rounded-full border px-3 py-1", step === i + 1 ? "border-ink bg-ink text-white" : step > i + 1 ? "border-success/40 bg-success-tint text-success" : "border-line text-ink-3")}>{i + 1}. {s}</li>
            ))}
          </ol>
          {step === 1 && (
            <div className="flex flex-wrap gap-6">
              <FakeQr />
              <div className="max-w-sm text-sm">
                <p>Scan with Google Authenticator, Microsoft Authenticator or 1Password. Can&apos;t scan? Type this key:</p>
                <p className="nums mt-2 flex items-center gap-2 rounded-md bg-sunken px-3 py-2 font-mono font-semibold tracking-wider">{SECRET}
                  <button type="button" aria-label="Copy key" onClick={() => { navigator.clipboard?.writeText(SECRET.replace(/ /g, "")).catch(() => {}); toast({ tone: "info", title: "Key copied" }); }} className="ml-auto text-ink-3 hover:text-ink"><Copy className="size-4" /></button>
                </p>
                <p className="mt-2 text-xs text-ink-3">Demo key and QR: they don&apos;t set anything up.</p>
                <Button className="mt-4" onClick={() => setStep(2)}>I&apos;ve scanned it</Button>
              </div>
            </div>
          )}
          {step === 2 && (
            <form onSubmit={verify} className="max-w-sm" data-testid="tfa-verify">
              <label htmlFor="tfa" className="text-sm font-semibold">6-digit code</label>
              <input id="tfa" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} className={cn(field, "nums mt-1 h-12 text-center text-2xl tracking-[0.4em]")} aria-invalid={!!err} />
              {err && <p className="mt-1 text-xs font-semibold text-danger" role="alert">{err}</p>}
              <div className="mt-4 flex gap-2"><Button type="submit">Verify and turn on</Button><Button variant="ghost" type="button" onClick={() => setStep(1)}>Back</Button></div>
            </form>
          )}
          {step === 3 && (
            <div data-testid="tfa-done">
              <p className="flex items-center gap-2 font-semibold text-success"><ShieldCheck className="size-5" /> Two-factor sign-in is on for owner@example.com</p>
              <p className="mt-2 text-sm text-ink-2">Save these backup codes somewhere safe. Each works once if you lose your phone.</p>
              <ul className="nums mt-3 grid max-w-sm grid-cols-2 gap-2 font-mono text-sm">
                {backup.map((b) => <li key={b} className="rounded-md bg-sunken px-3 py-1.5 text-center">{b}</li>)}
              </ul>
              <p className="mt-2 text-xs text-ink-3">Demo codes, not stored anywhere.</p>
            </div>
          )}
        </Card>
        <Card title={<span className="flex items-center gap-2"><KeyRound className="size-4 text-brand" /> Store policy</span>}>
          <div className="space-y-4">
            <Toggle checked={enforce} onChange={setEnforce} label="Require 2FA for all staff" hint="Staff without it are asked to set it up at next sign-in." />
            <Toggle checked={remember} onChange={setRemember} label="Remember trusted devices for 30 days" />
            <Toggle checked disabled onChange={() => {}} label="Always ask for refunds and role changes" hint="Owner-only actions need a fresh code." />
          </div>
          <DemoNote className="mt-4">SMS codes are not offered (excluded by the scope of work); authenticator apps only.</DemoNote>
        </Card>
      </div>
    </div>
  );
}
