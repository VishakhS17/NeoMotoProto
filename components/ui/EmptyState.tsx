import { cn } from "@/lib/format";

export function EmptyState({
  icon,
  title,
  body,
  action,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  body?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center rounded-xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center", className)}>
      <span className="grid size-14 place-items-center rounded-full bg-brand-tint text-brand [&_svg]:size-6">{icon}</span>
      <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
      {body && <p className="mt-1.5 max-w-sm text-sm text-ink-2">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
