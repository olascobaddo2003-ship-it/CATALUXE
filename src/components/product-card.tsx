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
      <div className="media-well relative aspect-[4/5] overflow-hidden">
        <Link href={`/shop/${product.slug}`} className="absolute inset-0 p-4 sm:p-5" aria-label={product.name}>
          <span className="relative block h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]">
            <ProductMedia images={product.images} plate={product.plate} alt="" />
          </span>
        </Link>
        {gone ? (
          <span className="pointer-events-none absolute top-3 left-3 bg-paper px-2 py-1 text-[10px] font-semibold tracking-[0.16em] uppercase">
            Sold out
          </span>
        ) : fresh ? (
          <span className="pointer-events-none absolute top-3 left-3 bg-navy px-2 py-1 text-[10px] font-semibold tracking-[0.16em] text-paper uppercase">
            New
          </span>
        ) : null}
        <FavoriteButton product={product} className="absolute top-3 right-3" />
      </div>
      <Link href={`/shop/${product.slug}`} className="block pt-3">
        <p className="text-[10px] tracking-[0.16em] text-mute uppercase">{brand.name}</p>
        <p className="mt-1 text-[12px] leading-5 font-semibold tracking-[0.06em] uppercase transition-colors group-hover:text-gold">
          {product.name}
        </p>
        <p className="mt-1 text-[13px] text-navy">
          {product.enquire ? "Price on request" : formatMoney(product.price)}
        </p>
      </Link>
    </article>
  );
}
