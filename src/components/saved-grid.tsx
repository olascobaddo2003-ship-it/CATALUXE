"use client";

import Link from "next/link";
import { useSaved, type SavedPiece } from "@/lib/saved";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";

export function SavedGrid() {
  const { pieces } = useSaved();

  if (pieces.length === 0) {
    return (
      <section className="page-shell py-20">
        <p className="kicker">Saved</p>
        <h1 className="display mt-3 text-5xl text-navy">Nothing saved yet</h1>
        <p className="mt-4 max-w-md text-sm leading-7 text-mute">
          Tap the heart on a piece and it stays here, on this browser.
        </p>
        <Link href="/shop" className="btn btn-navy mt-8">
          Shop the collection
        </Link>
      </section>
    );
  }

  return (
    <section className="page-shell py-14">
      <p className="kicker">Saved</p>
      <h1 className="display mt-3 text-5xl text-navy">Pieces you kept</h1>
      <p className="mt-3 text-sm text-mute">
        {pieces.length} {pieces.length === 1 ? "piece" : "pieces"} on this browser.
      </p>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {pieces.map((piece) => (
          <li key={piece.id}>
            <ProductCard product={asProduct(piece)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function asProduct(piece: SavedPiece): Product {
  return {
    id: piece.id,
    slug: piece.slug,
    name: piece.name,
    color: piece.color,
    description: "",
    details: "",
    price: piece.price,
    enquire: piece.enquire,
    category: "tops",
    dropId: "",
    images: piece.image ? [piece.image] : [],
    plate: piece.plate,
    sizes: [{ size: "M", stock: piece.soldOut ? 0 : 1 }],
    status: "live",
    createdAt: "",
  };
}
