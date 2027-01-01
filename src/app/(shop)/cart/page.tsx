"use client";

import Image from "next/image";
import Link from "next/link";
import { FREE_SHIPPING_OVER, formatMoney } from "@/lib/format";
import { PlateArt } from "@/components/plate";
import { useCart } from "@/components/cart-provider";

export default function CartPage() {
  const { lines, subtotal, setQty, remove } = useCart();

  return (
    <section className="page-shell py-12 lg:py-16">
      <p className="kicker">Your selection</p>
      <h1 className="display mt-3 text-5xl text-navy lg:text-7xl">Bag</h1>
      {lines.length === 0 ? (
        <div className="mt-12 max-w-md">
          <p className="text-sm leading-7 text-mute">Nothing in the bag yet.</p>
          <Link href="/shop" className="btn btn-navy mt-6">
            Shop the drop
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <ul className="lg:col-span-7">
            {lines.map((line) => (
              <li key={`${line.productId}-${line.size}`} className="flex gap-4 border-b border-line py-6">
                <Link href={`/shop/${line.slug}`} className="media-well relative block h-36 w-28 shrink-0 overflow-hidden">
                  {line.image ? (
                    <Image src={line.image} alt="" fill sizes="112px" className="object-contain p-2" />
                  ) : (
                    <PlateArt plate={line.plate} label={line.name} />
                  )}
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="font-medium">{line.name}</p>
                      <p className="mt-1 text-sm text-mute">
                        {line.color} / {line.size}
                      </p>
                    </div>
                    <p className="tabular-nums text-navy">{formatMoney(line.price * line.qty)}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs uppercase tracking-[0.14em]">
                      Qty
                      <select
                        value={line.qty}
                        onChange={(event) => setQty(line.productId, line.size, Number(event.target.value))}
                        className="h-9 border border-line bg-card px-2"
                      >
                        {Array.from({ length: line.max }, (_, index) => index + 1).map((qty) => (
                          <option key={qty} value={qty}>
                            {qty}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="text-xs uppercase tracking-[0.14em] text-mute transition-colors hover:text-navy"
                      onClick={() => remove(line.productId, line.size)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="panel h-fit p-6 lg:col-span-4 lg:col-start-9">
            <p className="kicker">Summary</p>
            <div className="mt-4 flex justify-between text-sm">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatMoney(subtotal)}</span>
            </div>
            <p className="mt-3 text-xs leading-5 text-mute">
              Shipping is calculated at checkout. Free over {formatMoney(FREE_SHIPPING_OVER)}.
            </p>
            <Link href="/checkout" className="btn btn-navy mt-6 w-full">
              Checkout
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}
