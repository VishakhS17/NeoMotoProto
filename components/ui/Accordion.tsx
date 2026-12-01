"use client";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/format";

export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  className,
}: {
  items: { title: React.ReactNode; content: React.ReactNode }[];
  multiple?: boolean;
  defaultOpen?: number[];
  className?: string;
}) {
  const [open, setOpen] = useState<number[]>(defaultOpen);
  const id = useId();
  const toggle = (i: number) =>
    setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : multiple ? [...o, i] : [i]));
  return (
    <div className={cn("divide-y divide-line border-y border-line", className)}>
      {items.map((it, i) => {
        const isOpen = open.includes(i);
        return (
          <div key={i}>
            <h3 className="font-sans">
              <button
                type="button"
                id={`${id}-h${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-c${i}`}
                onClick={() => toggle(i)}
                className="flex w-full items-center justify-between gap-4 py-4 text-left text-[0.9375rem] font-semibold text-ink"
              >
                {it.title}
                <ChevronDown className={cn("size-5 shrink-0 text-ink-3 transition-transform", isOpen && "rotate-180")} />
              </button>
            </h3>
            <div id={`${id}-c${i}`} role="region" aria-labelledby={`${id}-h${i}`} hidden={!isOpen} className="pb-4 text-ink-2">
              {it.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
