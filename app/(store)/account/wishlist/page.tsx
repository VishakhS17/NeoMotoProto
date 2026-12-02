import type { Metadata } from "next";
import { getBrands, getCollections, getProducts } from "@/lib/data";
import { toCard } from "@/lib/cards";
import { AccountWishlist } from "@/components/account/AccountPages";

export const metadata: Metadata = { title: "Wishlist" };

export default async function Page() {
  const [products, brands, collections] = await Promise.all([getProducts(), getBrands(), getCollections()]);
  return <AccountWishlist cards={products.map((p) => toCard(p, brands, collections))} />;
}
