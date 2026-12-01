import Link from "next/link";
import { cn } from "@/lib/format";

export function Breadcrumb({ items, className }: { items: { label: string; href?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm", className)}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-3">
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex min-w-0 items-center gap-2">
              {it.href && !last ? (
                <Link href={it.href} className="hover:text-brand">{it.label}</Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={cn(last && "truncate font-medium text-ink")}>{it.label}</span>
              )}
              {!last && <span aria-hidden className="text-line-strong">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
