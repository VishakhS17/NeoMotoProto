"use client";
import { useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/format";
import { useDialogBehaviour } from "./Drawer";

export function Modal({
  open,
  onClose,
  title,
  size = "md",
  dismissable = true,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  dismissable?: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const close = dismissable ? onClose : () => {};
  useDialogBehaviour(open, close, panel);
  if (!open) return null;
  const w = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-3xl", xl: "max-w-5xl" }[size];
  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-ink/45" onClick={close} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-label={typeof title === "string" ? title : undefined}
        className={cn("relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-xl bg-surface shadow-sheet sm:rounded-xl", w)}
      >
        {(title || dismissable) && (
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-3.5">
            <div className="font-display text-lg font-semibold">{title}</div>
            {dismissable && (
              <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-md hover:bg-sunken">
                <X className="size-5" />
              </button>
            )}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
        {footer && <div className="shrink-0 border-t border-line bg-paper px-5 py-3.5">{footer}</div>}
      </div>
    </div>
  );
}
