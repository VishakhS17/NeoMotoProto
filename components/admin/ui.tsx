"use client";
// Small admin UI kit: page header, cards, stats, toggles and table classes. Light theme, desktop only.
import { useId } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/format";

export function NewBadge({ className }: { className?: string }) {
  return (
    <span className={cn("condensed inline-flex items-center rounded bg-brand-signal px-1.5 text-[0.6875rem] font-bold uppercase leading-5 tracking-wide text-white", className)} data-testid="new-badge">
      New in this build
    </span>
  );
}

export function AdminHeader({
  title,
  description,
  actions,
  isNew,
  eyebrow,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  isNew?: boolean;
  eyebrow?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {(eyebrow || isNew) && (
          <div className="mb-1.5 flex items-center gap-2">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            {isNew && <NewBadge />}
          </div>
        )}
        <h1 className="text-[1.75rem] font-bold leading-tight">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-sm text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, actions, children, className, bodyClass, id }: { title?: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode; className?: string; bodyClass?: string; id?: string }) {
  return (
    <section id={id} className={cn("rounded-lg border border-line bg-surface", className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
          {title && <h2 className="font-sans text-[0.9375rem] font-semibold">{title}</h2>}
          {actions}
        </div>
      )}
      <div className={cn("p-5", bodyClass)}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, delta, hint, tone }: { label: string; value: React.ReactNode; delta?: number; hint?: string; tone?: "warn" }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <p className="text-xs font-semibold text-ink-3">{label}</p>
      <p className={cn("nums mt-1 font-display text-[1.625rem] font-bold leading-tight", tone === "warn" && "text-warning")}>{value}</p>
      <p className="nums mt-0.5 text-xs text-ink-3">
        {delta != null && <span className={cn("mr-1 font-semibold", delta >= 0 ? "text-success" : "text-danger")}>{delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}%</span>}
        {hint}
      </p>
    </div>
  );
}

export function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode; hint?: React.ReactNode; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <label htmlFor={id} className="min-w-0 text-sm">
        <span className="font-semibold text-ink">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-ink-3">{hint}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50", checked ? "bg-brand" : "bg-line-strong")}
      >
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]", checked ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}

export function DemoNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 rounded-md bg-info-tint px-3 py-2 text-sm text-info", className)}>
      <Info className="mt-0.5 size-4 shrink-0" /> <span>{children}</span>
    </p>
  );
}

/** Shared table classes so every admin table looks the same. */
export const tbl = {
  wrap: "relative overflow-x-auto",
  table: "nums w-full text-sm",
  thead: "bg-sunken text-left text-xs text-ink-3",
  th: "px-4 py-2.5 font-semibold whitespace-nowrap",
  tr: "border-t border-line hover:bg-paper",
  td: "px-4 py-2.5 align-middle",
};

export const field = "h-9 w-full rounded-md border border-line-strong bg-surface px-2.5 text-sm text-ink";

export const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function MiniBars({ values, labels, height = 140, format }: { values: number[]; labels: string[]; height?: number; format: (n: number) => string }) {
  const max = Math.max(...values, 1);
  return (
    <div>
      <div className="flex items-end gap-1" style={{ height }} role="img" aria-label={`Bar chart, ${values.length} days`}>
        {values.map((v, i) => (
          <div key={i} className="group relative flex h-full flex-1 items-end">
            <div className="w-full rounded-t-[3px] bg-brand/80 transition-colors group-hover:bg-brand-strong" style={{ height: `${Math.max(2, (v / max) * 100)}%` }} />
            <span className="nums pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-1.5 py-0.5 text-[0.6875rem] text-white group-hover:block">
              {labels[i]} · {format(v)}
            </span>
          </div>
        ))}
      </div>
      <div className="nums mt-1.5 flex justify-between text-[0.6875rem] text-ink-3">
        <span>{labels[0]}</span>
        <span>{labels[Math.floor(labels.length / 2)]}</span>
        <span>{labels[labels.length - 1]}</span>
      </div>
    </div>
  );
}
