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
      <div className="aspect-square overflow-hidden bg-[#f3f1ed]">
        <ProductMedia images={images} plate={plate} alt={name} active={active} />
      </div>
      {images.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              aria-label={`Photo ${index + 1}`}
              onClick={() => setActive(index)}
              className={`relative aspect-square overflow-hidden border ${
                index === active ? "border-ink" : "border-transparent"
              }`}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-contain bg-card" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
