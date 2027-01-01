import Link from "next/link";
import { brand } from "@/lib/brand";
import { formatMoney, stockOf } from "@/lib/format";
import type { Drop, Product } from "@/lib/types";
import { FavoriteButton } from "./favorite-button";
import { ProductMedia } from "./media";

export function ProductCard({
  product,
  fresh = false,
}: {
  product: Product;
  drop?: Drop;
  fresh?: boolean;
}) {
  const gone = !product.enquire && stockOf(product.sizes) === 0;
  return (
    <article className="group">
      <div className="relative aspect-square overflow-hidden bg-[#f5f5f5]">
        <Link href={`/shop/${product.slug}`} className="absolute inset-0" aria-label={product.name}>
          <ProductMedia images={product.images} plate={product.plate} alt="" />
        </Link>
        {gone ? (
          <span className="pointer-events-none absolute top-3 left-3 bg-white px-2 py-1 text-[10px] font-bold tracking-[0.14em] uppercase">
            Sold out
          </span>
        ) : fresh ? (
          <span className="pointer-events-none absolute top-3 left-3 bg-orange px-2 py-1 text-[10px] font-bold tracking-[0.14em] text-white uppercase">
            New
          </span>
        ) : null}
        <FavoriteButton product={product} className="absolute top-3 right-3" />
      </div>
      <Link href={`/shop/${product.slug}`} className="block">
        <p className="mt-3 text-[11px] text-[#8a8a8a]">{brand.name}</p>
        <p className="mt-1 text-[12px] leading-5 font-bold tracking-[0.04em] uppercase group-hover:text-orange">
          {product.name}
        </p>
        <p className="mt-1 text-[13px] font-semibold">
          {product.enquire ? "Price on request" : formatMoney(product.price)}
        </p>
      </Link>
    </article>
  );
}
