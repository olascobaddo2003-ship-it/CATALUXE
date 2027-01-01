"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { formatMoney } from "@/lib/format";
import { PlateArt } from "./plate";
import { useCart } from "./cart-provider";

export function CartDrawer() {
  const { lines, open, setOpen, subtotal, setQty, remove } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close bag"
        className="absolute inset-0 bg-ink/40"
        onClick={() => setOpen(false)}
      />
      <aside className="absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <p className="text-xs uppercase tracking-[0.18em]">Bag</p>
          <button type="button" className="text-xs uppercase tracking-[0.18em]" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center px-5">
            <p className="font-display text-4xl">Empty</p>
            <Link href="/shop" className="mt-6 text-xs uppercase tracking-[0.18em] underline underline-offset-4" onClick={() => setOpen(false)}>
              Shop the drop
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5">
              {lines.map((line) => (
                <li key={`${line.productId}-${line.size}`} className="flex gap-4 border-b border-line py-5">
                  <Link
                    href={`/shop/${line.slug}`}
                    onClick={() => setOpen(false)}
                    className="relative block h-28 w-24 shrink-0 overflow-hidden bg-card"
                  >
                    {line.image ? (
                      <Image src={line.image} alt="" fill sizes="96px" className="object-cover" />
                    ) : (
                      <PlateArt plate={line.plate} label={line.name} />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <p className="text-sm">{line.name}</p>
                      <p className="text-sm tabular-nums">{formatMoney(line.price * line.qty)}</p>
                    </div>
                    <p className="mt-1 text-xs text-mute">
                      {line.color} / {line.size}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <label className="flex items-center gap-2 text-xs uppercase tracking-[0.14em]">
                        Qty
                        <select
                          value={line.qty}
                          onChange={(event) => setQty(line.productId, line.size, Number(event.target.value))}
                          className="h-8 border border-line bg-transparent px-2"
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
                        className="text-xs uppercase tracking-[0.14em] text-mute"
                        onClick={() => remove(line.productId, line.size)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-5 py-5">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatMoney(subtotal)}</span>
              </div>
              <p className="mt-2 text-xs text-mute">Shipping is calculated at checkout.</p>
              <Link
                href="/checkout"
                onClick={() => setOpen(false)}
                className="mt-5 flex h-12 items-center justify-center bg-ink text-xs uppercase tracking-[0.2em] text-paper hover:bg-[#322e29]"
              >
                Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
