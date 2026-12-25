"use client";

import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { useId } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/format";

/** One collapsible card in the options panel. The badge says how many things are chosen inside. */
export function OptionCard({
  title,
  count,
  open,
  onToggle,
  children,
}: {
  title: string;
  count?: number;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <section className={cn("rounded-xl border bg-surface transition-shadow", open ? "border-line-strong shadow-md" : "border-line")}>
      <h2 className="text-base">
        <button
          type="button"
          id={`${id}-h`}
          aria-expanded={open}
          aria-controls={`${id}-c`}
          className="flex min-h-14 w-full items-center gap-3 rounded-xl px-4 py-3 text-left"
          onClick={(e) => {
            // Another card may close above this one: keep the pressed heading where it was on screen.
            const heading = e.currentTarget;
            const top = heading.getBoundingClientRect().top;
            flushSync(onToggle);
            window.scrollBy({ top: heading.getBoundingClientRect().top - top, behavior: "instant" });
          }}
        >
          <span className="flex-1">{title}</span>
          {count !== undefined && !open && (
            <span className="nums grid size-6 place-items-center rounded-full bg-sunken font-sans text-xs font-semibold text-ink-2">
              {count}
              <span className="sr-only"> selected</span>
            </span>
          )}
          <span className={cn("grid size-7 place-items-center rounded-full", open && "bg-sunken")}>
            <ChevronDown aria-hidden className={cn("size-4 transition-transform", open && "rotate-180")} />
          </span>
        </button>
      </h2>
      <div id={`${id}-c`} role="region" aria-labelledby={`${id}-h`} hidden={!open} className="px-4 pb-4">
        {children}
      </div>
    </section>
  );
}

/** The chosen option in words, then every option as a picture tile. */
export function OptionTiles<T extends string>({
  options,
  value,
  folder,
  wide,
  extra,
  disabled,
  onPick,
}: {
  options: { id: T; label: string; note?: string }[];
  value: T;
  /** Start of the picture name in public/configurator. */
  folder: string;
  wide?: boolean;
  extra?: string;
  disabled: boolean;
  onPick: (id: T) => void;
}) {
  const chosen = options.find((o) => o.id === value);
  return (
    <>
      <p className="font-semibold">{chosen?.label}</p>
      {chosen?.note && <p className="text-sm text-ink-2">{chosen.note}</p>}
      {extra && <p className="text-sm text-ink-3">{extra}</p>}
      <div className={cn("mt-3 grid gap-2", options.length === 4 ? "grid-cols-4" : "grid-cols-3")}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            title={o.label}
            aria-label={o.label}
            aria-pressed={value === o.id}
            disabled={disabled}
            className={cn(
              "overflow-hidden rounded-lg border-2 bg-white transition-colors disabled:opacity-50",
              value === o.id ? "border-ink" : "border-line hover:border-ink-3",
            )}
            onClick={() => onPick(o.id)}
          >
            <Image
              src={`/configurator/${folder}-${o.id}.webp`}
              alt=""
              width={wide ? 264 : 208}
              height={wide ? 176 : 208}
              unoptimized
              className={cn("w-full", wide ? "aspect-[3/2] object-cover" : "aspect-square object-contain p-1.5")}
            />
          </button>
        ))}
      </div>
    </>
  );
}
