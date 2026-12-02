"use client";
import { useMemo } from "react";
import { useShop } from "@/components/providers/ShopProvider";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { couponStore, stockOverrideStore, tradeStore } from "@/lib/demo-stores";
import { evaluateCoupon, priceLines, tradeSummary } from "@/lib/pricing";

/** Cart lines priced against the live catalogue (stock, flash caps) plus the applied coupon. */
export function useCart() {
  const shop = useShop();
  const config = useCommerce();
  const overrides = stockOverrideStore.useValue();
  const code = couponStore.useValue();
  const trade = tradeStore.useValue();
  return useMemo(() => {
    const tradeApproved = trade?.status === "approved";
    const lines = priceLines(shop.cart, config, overrides, tradeApproved);
    const subtotal = lines.reduce((n, l) => n + l.amount, 0);
    const coupon = code && lines.length ? evaluateCoupon(code, config.coupons, lines) : null;
    const discount = coupon?.ok ? coupon.discount : 0;
    const blocking = lines.filter((l) => l.issue?.blocking);
    const collections = [...new Set(lines.map((l) => l.meta?.collection).filter(Boolean) as string[])];
    const weightGrams = lines.reduce((n, l) => n + (l.meta?.weightGrams ?? 500) * l.qty, 0);
    const tradeInfo = { approved: tradeApproved, account: trade, ...tradeSummary(lines, config.tradeMinOrderInr) };
    return { ...shop, config, lines, subtotal, code, coupon, discount, blocking, collections, weightGrams, overrides, trade: tradeInfo };
  }, [shop, config, overrides, code, trade]);
}

export function applyCoupon(code: string | null) {
  couponStore.set(code ? code.trim().toUpperCase() : null);
}
