"use client";
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import type { Currency } from "@/lib/types";
import { INR, formatMoney } from "@/lib/format";

type Ctx = {
  currency: Currency;
  currencies: Currency[];
  setCurrency: (code: Currency["code"]) => void;
  format: (inr: number) => string;
};

const CurrencyContext = createContext<Ctx | null>(null);
const KEY = "nm_currency";
const EVENT = "nm:currency";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}
function read(): string {
  try { return localStorage.getItem(KEY) || "INR"; } catch { return "INR"; }
}

export function CurrencyProvider({ currencies, children }: { currencies: Currency[]; children: React.ReactNode }) {
  const code = useSyncExternalStore(subscribe, read, () => "INR");

  const setCurrency = useCallback((c: Currency["code"]) => {
    try { localStorage.setItem(KEY, c); } catch {}
    window.dispatchEvent(new Event(EVENT));
  }, []);

  const value = useMemo<Ctx>(() => {
    const currency = currencies.find((c) => c.code === code) ?? INR;
    return { currency, currencies, setCurrency, format: (inr) => formatMoney(inr, currency) };
  }, [code, currencies, setCurrency]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): Ctx {
  const ctx = useContext(CurrencyContext);
  if (!ctx) return { currency: INR, currencies: [INR], setCurrency: () => {}, format: (n) => formatMoney(n) };
  return ctx;
}
