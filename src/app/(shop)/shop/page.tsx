import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop-browser";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = { title: "The collection" };

export default async function ShopPage() {
  const { products } = await getCatalog();
  return <ShopBrowser products={products} />;
}
