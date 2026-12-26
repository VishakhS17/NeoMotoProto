"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { cn } from "@/lib/format";
import { BIKES, BRANDS, bikeHref, findBike } from "./bikes/list";

/** The button that says which bike is open, and the dialog that lists every bike by brand and type. */
export function BikePicker({ bikeId }: { bikeId: string }) {
  const [open, setOpen] = useState(false);
  const brand = findBike(bikeId)?.brand;
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className="font-tech inline-flex min-h-11 items-center gap-2 rounded-lg border border-line-strong bg-surface px-4 text-sm font-semibold transition-colors hover:border-ink"
        onClick={() => setOpen(true)}
      >
        Change bike
        <ChevronDown aria-hidden className="size-4" />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Choose your bike" size="lg">
        <Tabs
          initial={Math.max(0, BRANDS.findIndex((b) => b.id === brand))}
          tabs={BRANDS.map(({ id, name }) => {
            const bikes = BIKES.filter((b) => b.brand === id);
            return {
              label: name,
              content: (
                <div className="space-y-5">
                  {[...new Set(bikes.map((b) => b.type))].map((type) => (
                    <section key={type}>
                      <h3 className="text-sm text-ink-2">{type}</h3>
                      <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {bikes
                          .filter((b) => b.type === type)
                          .map((b) => (
                            <li key={b.id}>
                              <Link
                                href={bikeHref(b)}
                                aria-current={b.id === bikeId ? "page" : undefined}
                                onClick={() => setOpen(false)}
                                className={cn(
                                  "flex h-full min-h-18 flex-col justify-between gap-2 rounded-lg border-2 bg-surface p-3 transition-colors",
                                  b.id === bikeId ? "border-ink" : "border-line hover:border-ink-3",
                                )}
                              >
                                <span className="font-semibold">{b.name}</span>
                                <span className={cn("text-xs", b.ready ? "font-semibold text-brand" : "text-ink-3")}>{b.ready === "full" ? "Ready in 3D" : b.ready ? "Early 3D preview" : "3D coming soon"}</span>
                              </Link>
                            </li>
                          ))}
                      </ul>
                    </section>
                  ))}
                </div>
              ),
            };
          })}
        />
      </Modal>
    </>
  );
}
