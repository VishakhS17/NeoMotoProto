"use client";
import { useId, useRef, useState } from "react";
import { cn } from "@/lib/format";

export function Tabs({
  tabs,
  initial = 0,
  className,
}: {
  tabs: { label: React.ReactNode; content: React.ReactNode }[];
  initial?: number;
  className?: string;
}) {
  const [active, setActive] = useState(initial);
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    const next = (i + dir + tabs.length) % tabs.length;
    setActive(next);
    refs.current[next]?.focus();
  };
  return (
    <div className={className}>
      <div role="tablist" className="no-scrollbar flex gap-6 overflow-x-auto border-b border-line">
        {tabs.map((t, i) => (
          <button
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            role="tab"
            id={`${id}-t${i}`}
            aria-selected={active === i}
            aria-controls={`${id}-p${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              "-mb-px shrink-0 border-b-2 py-3 text-[0.9375rem] font-semibold transition-colors",
              active === i ? "border-brand-signal text-ink" : "border-transparent text-ink-3 hover:text-ink",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={i} role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={active !== i} className="pt-5">
          {t.content}
        </div>
      ))}
    </div>
  );
}
