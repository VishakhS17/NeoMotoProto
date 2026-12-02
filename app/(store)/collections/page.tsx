import { redirect } from "next/navigation";

// The collections index is the full listing, grouped by its Category filter.
export default function CollectionsIndex() {
  redirect("/products");
}
