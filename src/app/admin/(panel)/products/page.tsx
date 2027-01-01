import Link from "next/link";
import { DeletePiece } from "@/components/delete-piece";
import { ProductMedia } from "@/components/media";
import { formatMoney, stockOf } from "@/lib/format";
import { getStore } from "@/lib/store";

export default async function ProductsPage() {
  const store = await getStore();
  const drops = new Map(store.drops.map((drop) => [drop.id, drop]));
  return (
    <section>
      <div className="flex items-end justify-between gap-4">
        <h1 className="font-display text-5xl uppercase leading-none">Pieces</h1>
        <Link href="/admin/products/new" className="text-xs uppercase tracking-[0.16em] underline underline-offset-4">
          Add a piece
        </Link>
      </div>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {store.products.map((product) => {
          const drop = drops.get(product.dropId);
          return (
            <li key={product.id} className="flex items-center gap-4 py-4">
              <div className="h-20 w-16 shrink-0 overflow-hidden bg-card">
                <ProductMedia images={product.images} plate={product.plate} alt="" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate">{product.name}</p>
                <p className="text-xs text-mute">
                  {drop ? `${drop.code} ${drop.name}` : "No drop"} · {product.status} · {stockOf(product.sizes)} in stock
                </p>
              </div>
              <p className="hidden text-sm tabular-nums sm:block">{formatMoney(product.price)}</p>
              <Link href={`/admin/products/${product.id}`} className="text-xs uppercase tracking-[0.14em]">
                Edit
              </Link>
              <DeletePiece id={product.id} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
