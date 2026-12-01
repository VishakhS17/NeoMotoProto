import { X } from "lucide-react";
import { cn } from "@/lib/format";

/** Trust chip: icon + short reassurance, used under the hero and on product pages. */
export function TrustChip({ icon, title, sub }: { icon: React.ReactNode; title: string; sub?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-lg border border-line bg-surface px-3.5 py-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-brand-tint text-brand [&_svg]:size-[18px]">{icon}</span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold leading-snug text-ink">{title}</span>
        {sub && <span className="mt-0.5 block text-xs leading-snug text-ink-3">{sub}</span>}
      </span>
    </div>
  );
}

/** Filter / choice chip. Selectable, optionally removable. */
export function Chip({
  selected,
  onClick,
  onRemove,
  disabled,
  className,
  children,
}: {
  selected?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border text-sm transition-colors",
        selected ? "border-brand bg-brand-tint font-semibold text-brand-strong" : "border-line-strong bg-surface text-ink hover:border-ink",
        disabled && "pointer-events-none opacity-45 line-through",
        className,
      )}
    >
      <button type="button" onClick={onClick} aria-pressed={selected} disabled={disabled} className={cn("h-full rounded-full", onRemove ? "pl-3.5" : "px-3.5")}>
        {children}
      </button>
      {onRemove && (
        <button type="button" aria-label="Remove filter" onClick={onRemove} className="mr-1.5 grid size-6 place-items-center rounded-full hover:bg-black/5">
          <X className="size-3.5" />
        </button>
      )}
    </span>
  );
}
