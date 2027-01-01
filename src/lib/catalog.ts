import { cacheTag } from "next/cache";
import { getStore, visibleDrop } from "./store";
import type { Drop, Product } from "./types";

export async function getCatalog() {
  "use cache";
  cacheTag("catalog");
  const store = await getStore();
  const drops = [...store.drops].sort((a, b) => b.code.localeCompare(a.code));
  const liveDropIds = new Set(
    store.drops.filter((drop) => visibleDrop(drop.status)).map((drop) => drop.id),
  );
  const products = store.products
    .filter((product) => product.status === "live" && liveDropIds.has(product.dropId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { drops, products };
}

export function dropOf(drops: Drop[], id: string) {
  return drops.find((drop) => drop.id === id);
}

export function piecesIn(products: Product[], dropId: string) {
  return products.filter((product) => product.dropId === dropId);
}
