import { cn } from "@/lib/format";

/** Labelled form field with hint and error text wired for screen readers. */
export function Field({
  id,
  label,
  error,
  hint,
  optional,
  className,
  children,
}: {
  id: string;
  label: React.ReactNode;
  error?: string | null;
  hint?: React.ReactNode;
  optional?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">
        {label} {optional && <span className="font-normal text-ink-3">(optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-err`} className="mt-1 text-xs font-semibold text-danger" role="alert">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-ink-3">{hint}</p>
      ) : null}
    </div>
  );
}

export const inputClass = (invalid?: boolean, extra?: string) =>
  cn(
    "h-11 w-full rounded-md border bg-surface px-3 text-[0.9375rem] text-ink placeholder:text-ink-3/80 disabled:bg-sunken disabled:text-ink-3",
    invalid ? "border-danger" : "border-line-strong",
    extra,
  );

export function TextInput({ invalid, className, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      aria-describedby={rest.id ? (invalid ? `${rest.id}-err` : `${rest.id}-hint`) : undefined}
      className={inputClass(invalid, className)}
      {...rest}
    />
  );
}

export function SelectInput({ invalid, className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select aria-invalid={invalid || undefined} className={inputClass(invalid, cn("pr-8", className))} {...rest}>
      {children}
    </select>
  );
}

export function Checkbox({ checked, onChange, children, id, className }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; id: string; className?: string }) {
  return (
    <label htmlFor={id} className={cn("flex cursor-pointer items-start gap-2.5 text-sm text-ink-2", className)}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-[var(--color-brand)]" />
      <span>{children}</span>
    </label>
  );
}
