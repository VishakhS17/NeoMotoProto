"use client";
import { cn } from "@/lib/format";
import { passwordStrength } from "@/lib/auth";

export function PasswordMeter({ value }: { value: string }) {
  if (!value) return null;
  const s = passwordStrength(value);
  const colors = ["bg-danger", "bg-warning", "bg-info", "bg-success"];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < Math.max(1, s.score) ? colors[s.score] : "bg-sunken")} />
        ))}
      </div>
      <p className="mt-1 text-xs text-ink-3">Strength: <span className="font-semibold text-ink-2">{s.label}</span></p>
    </div>
  );
}
