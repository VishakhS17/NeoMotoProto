"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/format";

type Tone = "success" | "error" | "info";
type ToastItem = { id: number; tone: Tone; title: string; body?: string };
type Ctx = { toast: (t: Omit<ToastItem, "id">) => void };

const ToastContext = createContext<Ctx>({ toast: () => {} });

const toneStyle: Record<Tone, string> = {
  success: "border-success/30 [&_svg]:text-success",
  error: "border-danger/30 [&_svg]:text-danger",
  info: "border-info/30 [&_svg]:text-info",
};
const Icon = { success: CheckCircle2, error: AlertCircle, info: Info };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const dismiss = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (t: Omit<ToastItem, "id">) => {
      const id = Date.now() + Math.random();
      setItems((xs) => [...xs.slice(-2), { ...t, id }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss],
  );
  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-6 sm:items-end">
        {items.map((t) => {
          const I = Icon[t.tone];
          return (
            <div key={t.id} role="status" className={cn("pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 rounded-lg border bg-surface p-3.5 shadow-pop", toneStyle[t.tone])}>
              <I className="mt-0.5 size-5 shrink-0" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{t.title}</p>
                {t.body && <p className="mt-0.5 text-sm text-ink-2">{t.body}</p>}
              </div>
              <button aria-label="Dismiss" onClick={() => dismiss(t.id)} className="rounded p-0.5 text-ink-3 hover:text-ink">
                <X className="size-4 !text-ink-3" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
