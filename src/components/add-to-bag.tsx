"use client";

import { useState } from "react";
import { useCart } from "./cart-provider";
import type { Product } from "@/lib/types";

export function AddToBag({ product }: { product: Product }) {
  const available = product.sizes.filter((size) => size.stock > 0);
  const [size, setSize] = useState(available[0]?.size ?? product.sizes[0]?.size ?? "");
  const [note, setNote] = useState("");
  const { add } = useCart();
  const chosen = product.sizes.find((item) => item.size === size);
  const soldOut = !chosen || chosen.stock < 1;

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.18em] text-mute">Size</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {product.sizes.map((item) => {
          const out = item.stock < 1;
          const selected = item.size === size;
          return (
            <button
              key={item.size}
              type="button"
              disabled={out}
              onClick={() => {
                setSize(item.size);
                setNote("");
              }}
              className={`h-11 min-w-11 border px-3 text-xs uppercase tracking-[0.14em] disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${
                selected ? "border-ink bg-ink text-paper" : "border-line"
              }`}
            >
              {item.size}
            </button>
          );
        })}
      </div>
      {chosen && chosen.stock === 1 ? (
        <p className="mt-3 text-xs tracking-[0.16em] uppercase">Last one</p>
      ) : null}
      <button
        type="button"
        disabled={soldOut}
        onClick={() => {
          if (!chosen || chosen.stock < 1) return;
          add({
            productId: product.id,
            slug: product.slug,
            name: product.name,
            color: product.color,
            size: chosen.size,
            price: product.price,
            qty: 1,
            max: chosen.stock,
            image: product.images[0],
            plate: product.plate,
          });
          setNote("Added to bag");
        }}
        className="mt-6 flex h-12 w-full items-center justify-center bg-orange text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#e06f16] disabled:cursor-not-allowed disabled:bg-line disabled:text-mute"
      >
        {soldOut ? "Sold out" : "Add to bag"}
      </button>
      <p className="mt-3 min-h-5 text-xs uppercase tracking-[0.16em]" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
