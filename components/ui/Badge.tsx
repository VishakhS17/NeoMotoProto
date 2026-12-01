import { cn } from "@/lib/format";

export type BadgeTone = "sale" | "new" | "bestseller" | "stock-in" | "stock-low" | "stock-out" | "demo" | "neutral" | "success" | "warning" | "danger" | "info";

const tones: Record<BadgeTone, string> = {
  sale: "bg-brand-signal text-white",
  new: "bg-ink text-white",
  bestseller: "bg-brand-tint text-brand-strong",
  "stock-in": "bg-success-tint text-success",
  "stock-low": "bg-warning-tint text-warning",
  "stock-out": "bg-danger-tint text-danger",
  demo: "bg-info-tint text-info",
  neutral: "bg-sunken text-ink-2",
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  danger: "bg-danger-tint text-danger",
  info: "bg-info-tint text-info",
};

export function Badge({ tone = "neutral", className, children }: { tone?: BadgeTone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("condensed inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem] font-bold uppercase leading-4 tracking-[0.06em]", tones[tone], className)}>
      {children}
    </span>
  );
}
