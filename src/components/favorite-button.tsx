"use client";

import { pieceFrom, useSaved } from "@/lib/saved";
import type { Product } from "@/lib/types";

export function FavoriteButton({ product, className = "" }: { product: Product; className?: string }) {
  const saved = useSaved();
  const on = saved.has(product.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${product.name} from saved` : `Save ${product.name}`}
      onClick={() => saved.toggle(pieceFrom(product))}
      className={`z-10 flex h-9 w-9 items-center justify-center rounded-full bg-paper/95 text-ink shadow-[0_6px_18px_rgb(22_27_51_/_0.08)] transition-colors hover:text-gold ${on ? "text-gold" : ""} ${className}`}
    >
      <Heart on={on} />
    </button>
  );
}

function Heart({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        d="M12 19.4s-6.4-4-6.4-8.2a3.6 3.6 0 0 1 6.4-1.8 3.6 3.6 0 0 1 6.4 1.8c0 4.2-6.4 8.2-6.4 8.2z"
        fill={on ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  );
}
