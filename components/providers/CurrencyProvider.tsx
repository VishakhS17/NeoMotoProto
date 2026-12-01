"use client";
import { createContext, useCallback, useContext, useMemo } from "react";
import type { Country, Currency } from "@/lib/types";
import { INR, formatMoney } from "@/lib/format";
import { createLocalStore } from "@/lib/local-store";

type Ctx = {
  currency: Currency;
  currencies: Currency[];
  setCurrency: (code: Currency["code"]) => void;
  country: Country | null;
  countries: Country[];
  /** Ship-to country. Also switches the display currency to the country's default. */
  setCountry: (code: string) => void;
  format: (inr: number) => string;
};

const CurrencyContext = createContext<Ctx | null>(null);
const currencyStore = createLocalStore<Currency["code"]>("nm_currency", "INR");
const countryStore = createLocalStore<string>("nm_country", "IN");

export function CurrencyProvider({
  currencies,
  countries = [],
  children,
}: {
  currencies: Currency[];
  countries?: Country[];
  children: React.ReactNode;
}) {
  const code = currencyStore.useValue();
  const countryCode = countryStore.useValue();

  const setCurrency = useCallback((c: Currency["code"]) => currencyStore.set(c), []);
  const setCountry = useCallback(
    (cc: string) => {
      countryStore.set(cc);
      const ctry = countries.find((c) => c.code === cc);
      if (ctry) currencyStore.set(ctry.currency);
    },
    [countries],
  );

  const value = useMemo<Ctx>(() => {
    const currency = currencies.find((c) => c.code === code) ?? INR;
    const country = countries.find((c) => c.code === countryCode) ?? countries[0] ?? null;
    return { currency, currencies, setCurrency, country, countries, setCountry, format: (inr) => formatMoney(inr, currency) };
  }, [code, countryCode, currencies, countries, setCurrency, setCountry]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): Ctx {
  const ctx = useContext(CurrencyContext);
  if (!ctx)
    return { currency: INR, currencies: [INR], setCurrency: () => {}, country: null, countries: [], setCountry: () => {}, format: (n) => formatMoney(n) };
  return ctx;
}
