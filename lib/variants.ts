// Variant selection helpers shared by quick view and the product page. Client-safe.
import type { Product, Variant } from "@/lib/types";

type V = Pick<Product, "options" | "variants" | "price" | "salePrice" | "stock" | "maxPerOrder">;

export function defaultSelection(p: V): Record<string, string> {
  const firstInStock = p.variants.find((v) => v.stock > 0) ?? p.variants[0];
  if (firstInStock) return { ...firstInStock.options };
  return Object.fromEntries(p.options.map((o) => [o.name, o.values[0]]));
}

export function findVariant(p: V, sel: Record<string, string>): Variant | null {
  if (!p.variants.length) return null;
  return p.variants.find((v) => Object.entries(v.options).every(([k, val]) => sel[k] === val)) ?? null;
}

/** Price, stock and cap for the current selection (falls back to the product when it has no variants). */
export function resolve(p: V, sel: Record<string, string>) {
  const v = findVariant(p, sel);
  const price = v?.price ?? p.price;
  const salePrice = v ? v.salePrice : p.salePrice;
  const stock = v?.stock ?? p.stock;
  const unit = salePrice && salePrice < price ? salePrice : price;
  const cap = Math.max(0, Math.min(p.maxPerOrder || 99, stock));
  const label = v ? Object.values(v.options).join(" / ") : undefined;
  return { variant: v, price, salePrice, stock, unit, cap, label };
}

/** Whether choosing `value` for option `name` (keeping the rest) lands on an in-stock variant. */
export function optionAvailable(p: V, sel: Record<string, string>, name: string, value: string): boolean {
  if (!p.variants.length) return true;
  const v = findVariant(p, { ...sel, [name]: value });
  return !!v && v.stock > 0;
}
