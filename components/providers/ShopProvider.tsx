"use client";
// Cart and wishlist live in the browser (localStorage) for the prototype. Prices are stored in INR;
// display conversion happens in <Price>/useCurrency.
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { createLocalStore } from "@/lib/local-store";
import { tradeStore } from "@/lib/demo-stores";

export type CartLine = {
  key: string; // slug + variant id
  slug: string;
  name: string;
  brandName: string;
  image: string;
  price: number;
  salePrice: number | null;
  variantId?: string;
  variantLabel?: string;
  qty: number;
  maxPerOrder: number;
  stock: number;
};

export type CartProductInput = Omit<CartLine, "key" | "qty">;

export const cartStore = createLocalStore<CartLine[]>("nm_cart", []);
const wishStore = createLocalStore<string[]>("nm_wishlist", []);

type Ctx = {
  cart: CartLine[];
  cartCount: number;
  subtotal: number;
  addToCart: (p: CartProductInput, qty?: number) => { added: number; capped: boolean };
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  wishlist: string[];
  isWishlisted: (slug: string) => boolean;
  toggleWishlist: (slug: string) => boolean;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
};

const ShopContext = createContext<Ctx | null>(null);

export const unitPrice = (l: Pick<CartLine, "price" | "salePrice">) => (l.salePrice && l.salePrice < l.price ? l.salePrice : l.price);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const cart = cartStore.useValue();
  const wishlist = wishStore.useValue();
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = useCallback((p: CartProductInput, qty = 1) => {
    const key = p.slug + (p.variantId ? `:${p.variantId}` : "");
    const limit = Math.max(0, Math.min(p.maxPerOrder || 99, p.stock));
    let result = { added: 0, capped: false };
    cartStore.set((prev) => {
      const existing = prev.find((l) => l.key === key);
      const current = existing?.qty ?? 0;
      const next = Math.min(limit, current + qty);
      result = { added: next - current, capped: current + qty > limit };
      if (next <= 0) return prev;
      if (existing) return prev.map((l) => (l.key === key ? { ...l, qty: next } : l));
      return [...prev, { ...p, key, qty: next }];
    });
    return result;
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    cartStore.set((prev) =>
      // Approved trade accounts may exceed the retail per-order limit (the cart UI still caps parts outside the trade programme).
      prev.flatMap((l) => (l.key !== key ? [l] : qty <= 0 ? [] : [{ ...l, qty: Math.min(qty, tradeStore.read()?.status === "approved" ? l.stock : Math.min(l.maxPerOrder || 99, l.stock)) }])),
    );
  }, []);

  const removeLine = useCallback((key: string) => cartStore.set((prev) => prev.filter((l) => l.key !== key)), []);

  const clearCart = useCallback(() => cartStore.set([]), []);

  const toggleWishlist = useCallback((slug: string) => {
    let now = false;
    wishStore.set((prev) => {
      now = !prev.includes(slug);
      return now ? [...prev, slug] : prev.filter((s) => s !== slug);
    });
    return now;
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      cart,
      cartCount: cart.reduce((n, l) => n + l.qty, 0),
      subtotal: cart.reduce((n, l) => n + unitPrice(l) * l.qty, 0),
      addToCart,
      setQty,
      removeLine,
      clearCart,
      wishlist,
      isWishlisted: (s) => wishlist.includes(s),
      toggleWishlist,
      cartOpen,
      setCartOpen,
    }),
    [cart, wishlist, addToCart, setQty, removeLine, clearCart, toggleWishlist, cartOpen],
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): Ctx {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside <ShopProvider>");
  return ctx;
}
