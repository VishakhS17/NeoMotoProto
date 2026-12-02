"use client";
import { createContext, useContext, useSyncExternalStore } from "react";
import type { CommerceConfig } from "@/lib/commerce-types";

const CommerceContext = createContext<CommerceConfig | null>(null);

/** Plain commerce configuration (catalogue meta, coupons, couriers, zones, COD and EMI rules) for client screens. */
export function CommerceProvider({ config, children }: { config: CommerceConfig; children: React.ReactNode }) {
  return <CommerceContext.Provider value={config}>{children}</CommerceContext.Provider>;
}

export function useCommerce(): CommerceConfig {
  const ctx = useContext(CommerceContext);
  if (!ctx) throw new Error("useCommerce must be used inside <CommerceProvider>");
  return ctx;
}

const noop = () => () => {};
/** False during the server render and the first client render, true once localStorage can be read. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
