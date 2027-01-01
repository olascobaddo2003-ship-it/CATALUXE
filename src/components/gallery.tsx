"use client";

import Image from "next/image";
import { useState } from "react";
import type { Plate } from "@/lib/types";
import { ProductMedia } from "./media";

export function Gallery({
  images,
  plate,
  name,
}: {
  images: string[];
  plate: Plate;
  name: string;
}) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="media-well relative aspect-square overflow-hidden">
        <div className="absolute inset-6 sm:inset-10">
          <ProductMedia images={images} plate={plate} alt={name} active={active} sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </div>
      {images.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              aria-label={`Photo ${index + 1}`}
              onClick={() => setActive(index)}
              className={`media-well relative aspect-square overflow-hidden border transition-colors ${
                index === active ? "border-navy" : "border-transparent hover:border-line"
              }`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-contain p-2" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
