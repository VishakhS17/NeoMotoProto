"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, ChevronRight, Heart, MapPin, Package, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { useCurrency } from "@/components/providers/CurrencyProvider";
import { useShop } from "@/components/providers/ShopProvider";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClass } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Checkbox, Field, TextInput } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { ShopProductCard, type ShopCard } from "@/components/shop/ShopProductCard";
import { AddressForm, emptyAddress, validateAddress, type AddressDraft } from "@/components/checkout/AddressForm";
import { StatusBadge } from "@/components/orders/OrderParts";
import { addressStore, encodePw, passwordStrength, upsertAccount, validEmail, type Account } from "@/lib/auth";
import { money, ordersStore, type Order } from "@/lib/orders";
import type { Address } from "@/lib/types";
import { AccountFrame } from "./AccountFrame";
import { PasswordInput } from "./AuthForms";
import { PasswordMeter } from "./PasswordMeter";

export function useAccountOrders(a: Account | null): Order[] {
  const orders = ordersStore.useValue();
  if (!a) return [];
  return orders.filter((o) => (a.email && o.email === a.email) || (a.phone && o.phone.replace(/\D/g, "").endsWith(a.phone)));
}

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

// ---------- Overview ----------
export function AccountHome({ notice }: { notice?: string }) {
  return (
    <AccountFrame title="Your account">
      {(a) => <Overview account={a!} notice={notice} />}
    </AccountFrame>
  );
}

function Overview({ account: a, notice }: { account: Account; notice?: string }) {
  const orders = useAccountOrders(a);
  const addresses = addressStore.useValue()[a.id] ?? [];
  const { wishlist } = useShop();
  return (
    <div className="space-y-6">
      {notice && <p className="rounded-md border border-success/30 bg-success-tint px-4 py-3 text-sm font-semibold text-success" role="status">{notice}</p>}
      <p className="text-ink-2">Hi <b className="text-ink">{a.name.split(" ")[0]}</b>. Member since {fmtDate(a.createdAt)}{a.bike ? ` · rides a ${a.bike}` : ""}.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { href: "/account/orders", icon: Package, n: orders.length, label: "Orders" },
          { href: "/account/wishlist", icon: Heart, n: wishlist.length, label: "Wishlist" },
          { href: "/account/addresses", icon: MapPin, n: addresses.length, label: "Addresses" },
        ].map(({ href, icon: I, n, label }) => (
          <Link key={href} href={href} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-pop">
            <span className="grid size-10 place-items-center rounded-md bg-brand-tint text-brand"><I className="size-5" /></span>
            <span><span className="nums block font-display text-2xl font-bold leading-none">{n}</span><span className="text-sm text-ink-2">{label}</span></span>
          </Link>
        ))}
      </div>
      <section className="rounded-lg border border-line bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-base font-semibold">Recent orders</h2>
          <Link href="/account/orders" className="text-sm font-semibold text-brand hover:underline">See all</Link>
        </div>
        {orders.length ? <OrderList orders={orders.slice(0, 3)} /> : <p className="mt-3 text-sm text-ink-3">No orders yet. <Link href="/products" className="font-semibold text-brand underline">Find your next part</Link>.</p>}
      </section>
    </div>
  );
}

// ---------- Orders ----------
function OrderList({ orders }: { orders: Order[] }) {
  return (
    <ul className="mt-3 divide-y divide-line" data-testid="account-orders">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/orders/${o.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 hover:text-brand sm:flex-nowrap">
            <span className="flex shrink-0 -space-x-3">
              {o.lines.slice(0, 3).map((l) => (
                <span key={l.key} className="relative size-12 rounded-md border border-line bg-surface">
                  <Image src={l.image} unoptimized={l.image.endsWith(".svg")} alt="" fill sizes="48px" className="object-contain p-1" />
                </span>
              ))}
            </span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="flex flex-wrap items-center gap-2"><b className="nums">{o.number}</b><StatusBadge order={o} /></span>
              <span className="mt-0.5 block truncate text-ink-3">{fmtDate(o.createdAt)} · {o.lines.map((l) => l.name).join(", ")}</span>
            </span>
            <span className="nums shrink-0 font-semibold">{money(o, o.totals.total)}</span>
            <ChevronRight className="hidden size-4 shrink-0 text-ink-3 sm:block" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function AccountOrders() {
  return (
    <AccountFrame title="Orders">
      {(a) => <OrdersBody account={a!} />}
    </AccountFrame>
  );
}

function OrdersBody({ account }: { account: Account }) {
  const orders = useAccountOrders(account);
  const [tab, setTab] = useState<"all" | "open" | "done">("all");
  const shown = orders.filter((o) => (tab === "all" ? true : tab === "done" ? o.fulfilment.stage >= 5 || ["cancelled", "refunded"].includes(o.status) : o.fulfilment.stage < 5 && !["cancelled", "refunded"].includes(o.status)));
  if (!orders.length)
    return <EmptyState icon={<Package />} title="No orders yet" body="When you order, you can track it here and download the GST invoice." action={<Link href="/products" className={buttonClass("primary", "md")}>Shop parts</Link>} />;
  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <div className="flex gap-2" role="tablist">
        {(["all", "open", "done"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => setTab(t)} className={cn2(tab === t)}>{t === "all" ? "All" : t === "open" ? "In progress" : "Completed"}</button>
        ))}
      </div>
      {shown.length ? <OrderList orders={shown} /> : <p className="mt-4 text-sm text-ink-3">Nothing here.</p>}
    </div>
  );
}
const cn2 = (on: boolean) => `h-9 rounded-full border px-3.5 text-sm font-semibold ${on ? "border-ink bg-ink text-white" : "border-line-strong text-ink-2 hover:border-ink"}`;

// ---------- Wishlist ----------
export function AccountWishlist({ cards }: { cards: ShopCard[] }) {
  return (
    <AccountFrame title="Wishlist" requireAuth={false}>
      {(a) => <WishlistBody cards={cards} signedIn={!!a} />}
    </AccountFrame>
  );
}

function WishlistBody({ cards, signedIn }: { cards: ShopCard[]; signedIn: boolean }) {
  const { wishlist } = useShop();
  const items = wishlist.map((s) => cards.find((c) => c.slug === s)).filter((c): c is ShopCard => !!c);
  return (
    <div>
      <p className="mb-4 text-sm text-ink-3">Saved in this browser{signedIn ? "" : ". Sign in to see it next to your orders"}. Wishlists don&apos;t sync across devices in this build.</p>
      {items.length ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4" data-testid="wishlist-grid">
          {items.map((c) => <ShopProductCard key={c.slug} product={c} />)}
        </div>
      ) : (
        <EmptyState icon={<Heart />} title="Your wishlist is empty" body="Tap the heart on any part to save it for your next build." action={<Link href="/products" className={buttonClass("primary", "md")}>Browse parts</Link>} />
      )}
    </div>
  );
}

// ---------- Addresses ----------
export function AccountAddresses() {
  return (
    <AccountFrame title="Addresses">
      {(a) => <AddressesBody account={a!} />}
    </AccountFrame>
  );
}

function AddressesBody({ account }: { account: Account }) {
  const all = addressStore.useValue();
  const list = all[account.id] ?? [];
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const save = (next: Address[]) => addressStore.set((prev) => ({ ...prev, [account.id]: next }));

  if (editing) return <AddressEditor initial={editing === "new" ? null : editing} isFirst={!list.length} onCancel={() => setEditing(null)} onSave={(a) => {
    let next = editing === "new" ? [...list, a] : list.map((x) => (x.id === a.id ? a : x));
    if (a.default) next = next.map((x) => ({ ...x, default: x.id === a.id }));
    save(next);
    setEditing(null);
  }} />;

  return (
    <div>
      <div className="grid gap-3 md:grid-cols-2" data-testid="address-list">
        {list.map((a) => (
          <div key={a.id} className="flex flex-col rounded-lg border border-line bg-surface p-4 text-sm">
            <p className="flex items-center gap-2 font-semibold">{a.label}{a.default && <Badge tone="success">Default</Badge>}</p>
            <p className="mt-1.5 text-ink-2">{a.name}<br />{a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />{a.city}{a.state ? `, ${a.state}` : ""} {a.pin}<br />{a.phone}</p>
            <div className="mt-auto flex flex-wrap gap-1 pt-3">
              <Button size="sm" variant="ghost" onClick={() => setEditing(a)}><Pencil className="size-3.5" /> Edit</Button>
              {!a.default && <Button size="sm" variant="ghost" onClick={() => save(list.map((x) => ({ ...x, default: x.id === a.id })))}><Star className="size-3.5" /> Make default</Button>}
              <Button size="sm" variant="ghost" className="hover:text-danger" onClick={() => save(list.filter((x) => x.id !== a.id).map((x, i, arr) => ({ ...x, default: a.default ? i === 0 : x.default || arr.length === 1 })))}><Trash2 className="size-3.5" /> Delete</Button>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setEditing("new")} className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-surface text-sm font-semibold text-ink-2 hover:border-brand hover:text-brand" data-testid="add-address">
          <Plus className="size-5" /> Add an address
        </button>
      </div>
    </div>
  );
}

function AddressEditor({ initial, isFirst, onSave, onCancel }: { initial: Address | null; isFirst: boolean; onSave: (a: Address) => void; onCancel: () => void }) {
  const { countries } = useCommerce();
  const [cc, setCc] = useState(initial?.country ?? "IN");
  const country = countries.find((c) => c.code === cc) ?? countries[0];
  const [label, setLabel] = useState(initial?.label ?? (isFirst ? "Home" : "Work"));
  const [def, setDef] = useState(initial?.default ?? isFirst);
  const [draft, setDraft] = useState<AddressDraft>(initial ? { ...emptyAddress, name: initial.name, line1: initial.line1, line2: initial.line2, city: initial.city, region: initial.state, postal: initial.pin, phone: initial.phone.replace(/^\+\d{1,3}\s*/, "") } : emptyAddress);
  const [errors, setErrors] = useState<Partial<Record<keyof AddressDraft, string>>>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er = validateAddress(draft, country);
    setErrors(er);
    if (Object.keys(er).length) return;
    onSave({ id: initial?.id ?? `addr-${Date.now()}`, label: label.trim() || "Address", name: draft.name.trim(), line1: draft.line1.trim(), line2: draft.line2.trim(), city: draft.city.trim(), state: draft.region, pin: draft.postal.trim(), country: cc, phone: `${country.phoneCode} ${draft.phone}`, default: def });
  };
  return (
    <form onSubmit={submit} noValidate className="rounded-lg border border-line bg-surface p-5" data-testid="address-editor">
      <h2 className="mb-4 font-sans text-base font-semibold">{initial ? "Edit address" : "New address"}</h2>
      <Field id="ad-label" label="Label" className="mb-4 max-w-xs" hint="Home, Work, Workshop…"><TextInput id="ad-label" value={label} onChange={(e) => setLabel(e.target.value)} /></Field>
      <AddressForm country={country} countries={countries} onCountry={(c) => { setCc(c); setDraft((d) => ({ ...d, postal: "", region: "" })); }} value={draft} onChange={setDraft} errors={errors} />
      <Checkbox id="ad-default" className="mt-4" checked={def} onChange={setDef}>Use as my default address</Checkbox>
      <div className="mt-5 flex gap-2">
        <Button type="submit">Save address</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

// ---------- Profile ----------
export function AccountProfile() {
  return (
    <AccountFrame title="Profile">
      {(a) => <ProfileBody key={a!.id} account={a!} />}
    </AccountFrame>
  );
}

function ProfileBody({ account: a }: { account: Account }) {
  const { toast } = useToast();
  const { currency } = useCurrency();
  const [name, setName] = useState(a.name);
  const [email, setEmail] = useState(a.email ?? "");
  const [phone, setPhone] = useState(a.phone ?? "");
  const [bike, setBike] = useState(a.bike ?? "");
  const [marketing, setMarketing] = useState(a.marketing);
  const [cur, setCur] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setErr("Enter your name.");
    if (email && !validEmail(email)) return setErr("Check the email address.");
    setErr(null);
    upsertAccount({ ...a, name: name.trim(), email: email ? email.trim().toLowerCase() : null, phone: phone.replace(/\D/g, "").slice(-10) || null, bike: bike.trim() || undefined, marketing });
    toast({ tone: "success", title: "Profile saved" });
  };
  const changePw = (e: React.FormEvent) => {
    e.preventDefault();
    if (a.pw && a.pw !== encodePw(cur)) return setPwErr("Your current password is wrong.");
    if (passwordStrength(pw).score === 0) return setPwErr("Use at least 8 characters.");
    setPwErr(null);
    upsertAccount({ ...a, pw: encodePw(pw), methods: a.methods.includes("password") ? a.methods : [...a.methods, "password"] });
    setCur(""); setPw("");
    toast({ tone: "success", title: a.pw ? "Password changed" : "Password set" });
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <form onSubmit={save} className="space-y-4 rounded-lg border border-line bg-surface p-5" data-testid="profile-form">
        <h2 className="font-sans text-base font-semibold">Details</h2>
        <Field id="pf-name" label="Full name"><TextInput id="pf-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>
        <Field id="pf-email" label={<span className="flex items-center gap-2">Email {a.methods.includes("email-otp") && a.email === email && <Badge tone="success"><BadgeCheck className="size-3" />Verified</Badge>}</span>}><TextInput id="pf-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></Field>
        <Field id="pf-phone" label="Mobile" optional><TextInput id="pf-phone" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" className="nums" /></Field>
        <Field id="pf-bike" label="Your motorcycle" optional hint="Helps us suggest launches you'll care about. Not used for fitment checks."><TextInput id="pf-bike" value={bike} onChange={(e) => setBike(e.target.value)} placeholder="e.g. Super Meteor 650" /></Field>
        <Checkbox id="pf-mkt" checked={marketing} onChange={setMarketing}>Email me launches and offers</Checkbox>
        {err && <p className="text-sm font-semibold text-danger" role="alert">{err}</p>}
        <Button type="submit">Save changes</Button>
      </form>
      <div className="space-y-6">
        <form onSubmit={changePw} className="space-y-4 rounded-lg border border-line bg-surface p-5">
          <h2 className="font-sans text-base font-semibold">{a.pw ? "Change password" : "Set a password"}</h2>
          {!a.pw && <p className="text-sm text-ink-3">You sign in with {a.methods.includes("google") ? "Google" : "an email code"} today. Add a password as a backup.</p>}
          {a.pw && <Field id="pf-cur" label="Current password"><PasswordInput id="pf-cur" value={cur} onChange={setCur} autoComplete="current-password" /></Field>}
          <Field id="pf-new" label="New password"><PasswordInput id="pf-new" value={pw} onChange={setPw} autoComplete="new-password" /><PasswordMeter value={pw} /></Field>
          {pwErr && <p className="text-sm font-semibold text-danger" role="alert">{pwErr}</p>}
          <Button type="submit" variant="secondary">{a.pw ? "Change password" : "Set password"}</Button>
        </form>
        <section className="rounded-lg border border-line bg-surface p-5 text-sm">
          <h2 className="font-sans text-base font-semibold">Sign-in methods</h2>
          <ul className="mt-3 space-y-2">
            {([["email-otp", "Email code"], ["password", "Password"], ["google", "Google (mock)"]] as const).map(([m, l]) => (
              <li key={m} className="flex items-center justify-between"><span>{l}</span>{a.methods.includes(m) ? <Badge tone="success">On</Badge> : <Badge>Off</Badge>}</li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-3">Prices shown in {currency.code}. Change the country and currency in the header.</p>
        </section>
      </div>
    </div>
  );
}
