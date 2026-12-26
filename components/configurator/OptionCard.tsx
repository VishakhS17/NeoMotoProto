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

/** What is chosen in words, then every option as a picture tile. */
export function OptionTiles<T extends string>({
  options,
  value,
  pictures,
  folder,
  wide,
  extra,
  disabled,
  onPick,
}: {
  /** `picture` replaces the id in the picture name, for an option that looks different on some bikes. */
  options: { id: T; label: string; note?: string; picture?: string }[];
  value: T | T[];
  /** Folder in public that holds the pictures. */
  pictures: string;
  /** Start of the picture name. */
  folder: string;
  wide?: boolean;
  extra?: string;
  disabled: boolean;
  onPick: (id: T) => void;
}) {
  // One choice normally. A list means any number can be picked together.
  const picked = options.filter((o) => (typeof value === "string" ? value === o.id : value.includes(o.id)));
  return (
    <>
      {picked.length === 0 && <p className="font-semibold">None fitted</p>}
      {picked.map((o) => (
        <div key={o.id}>
          <p className="font-semibold">{o.label}</p>
          {o.note && <p className="text-sm text-ink-2">{o.note}</p>}
        </div>
      ))}
      {extra && <p className="text-sm text-ink-3">{extra}</p>}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            title={o.label}
            aria-label={o.label}
            aria-pressed={picked.includes(o)}
            disabled={disabled}
            className={cn(
              "overflow-hidden rounded-lg border-2 bg-white transition-colors disabled:opacity-50",
              picked.includes(o) ? "border-ink" : "border-line hover:border-ink-3",
            )}
            onClick={() => onPick(o.id)}
          >
            <Image
              src={`${pictures}/${folder}-${o.picture ?? o.id}.webp`}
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
