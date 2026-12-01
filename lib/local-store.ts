"use client";
// Tiny localStorage-backed store for demo browser state (cart, wishlist, country, newsletter…).
// Uses useSyncExternalStore so the server render and first client render agree (fallback value),
// then the stored value takes over after hydration.
import { useSyncExternalStore } from "react";

const EVENT = "nm:store";

export function createLocalStore<T>(key: string, fallback: T) {
  let cacheRaw: string | null | undefined;
  let cacheVal: T = fallback;

  const read = (): T => {
    let raw: string | null = null;
    try { raw = localStorage.getItem(key); } catch {}
    if (raw === cacheRaw) return cacheVal;
    cacheRaw = raw;
    try { cacheVal = raw == null ? fallback : (JSON.parse(raw) as T); } catch { cacheVal = fallback; }
    return cacheVal;
  };

  const subscribe = (cb: () => void) => {
    const onStorage = (e: StorageEvent) => (e.key === key || e.key === null) && cb();
    const onLocal = (e: Event) => (e as CustomEvent<string>).detail === key && cb();
    window.addEventListener("storage", onStorage);
    window.addEventListener(EVENT, onLocal);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(EVENT, onLocal);
    };
  };

  const set = (next: T | ((prev: T) => T)) => {
    const value = typeof next === "function" ? (next as (p: T) => T)(read()) : next;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
  };

  const useValue = () => useSyncExternalStore(subscribe, read, () => fallback);

  return { useValue, set, read };
}
