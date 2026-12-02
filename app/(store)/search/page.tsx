import { redirect } from "next/navigation";

// /search?q=… is an alias for the listing's search mode.
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  redirect(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
}
