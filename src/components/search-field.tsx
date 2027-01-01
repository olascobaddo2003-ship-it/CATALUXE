"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatMoney } from "@/lib/format";

export type SearchHit = {
  slug: string;
  name: string;
  color: string;
  price: number;
  image?: string;
};

export function SearchField({
  hits,
  wide = false,
  onPick,
}: {
  hits: SearchHit[];
  wide?: boolean;
  onPick?: () => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const query = q.trim().toLowerCase();
  const matches = query
    ? hits.filter((hit) => `${hit.name} ${hit.color}`.toLowerCase().includes(query)).slice(0, 6)
    : [];
  const show = open && query.length > 0;

  function go(slug: string) {
    setOpen(false);
    setQ("");
    onPick?.();
    router.push(`/shop/${slug}`);
  }

  return (
    <div className={`relative ${wide ? "w-full" : ""}`}>
      <form action="/shop" className={wide ? "w-full" : ""}>
        <input
          name="q"
          value={q}
          placeholder="Search"
          autoComplete="off"
          role="combobox"
          aria-expanded={show}
          aria-controls="search-suggestions"
          aria-autocomplete="list"
          className={`rounded-full border border-[#e6e6e6] text-sm outline-none focus:border-navy ${
            wide ? "h-11 w-full px-4" : "h-9 w-44 px-4 lg:w-52"
          }`}
          onChange={(event) => {
            setQ(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              return;
            }
            if (!show || matches.length === 0) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActive((current) => (current + 1) % matches.length);
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActive((current) => (current === 0 ? matches.length - 1 : current - 1));
            } else if (event.key === "Enter" && matches[active]) {
              event.preventDefault();
              go(matches[active].slug);
            }
          }}
        />
      </form>
      {show ? (
        <ul
          id="search-suggestions"
          role="listbox"
          className={`absolute z-50 mt-2 overflow-hidden rounded-2xl border border-[#ececec] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.12)] ${
            wide ? "right-0 left-0" : "right-0 w-80"
          }`}
        >
          {matches.length === 0 ? (
            <li className="px-4 py-3 text-sm text-[#666]">No pieces match “{q.trim()}”.</li>
          ) : (
            matches.map((hit, index) => (
              <li key={hit.slug} role="option" aria-selected={index === active}>
                <button
                  type="button"
                  className={`flex w-full items-center gap-3 px-3 py-2 text-left ${index === active ? "bg-[#f7f7f7]" : ""}`}
                  onMouseEnter={() => setActive(index)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    go(hit.slug);
                  }}
                >
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden bg-[#f5f5f5]">
                    {hit.image ? (
                      <Image src={hit.image} alt="" width={96} height={96} className="h-full w-full object-contain" />
                    ) : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-bold tracking-[0.04em] uppercase">{hit.name}</span>
                    <span className="block truncate text-[12px] text-[#777]">{hit.color}</span>
                  </span>
                  <span className="shrink-0 text-[13px] font-semibold">{formatMoney(hit.price)}</span>
                </button>
              </li>
            ))
          )}
          <li className="border-t border-[#f0f0f0]">
            <button
              type="button"
              className="block w-full px-4 py-3 text-left text-[12px] font-bold tracking-[0.08em] text-orange uppercase"
              onMouseDown={(event) => {
                event.preventDefault();
                setOpen(false);
                onPick?.();
                router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
              }}
            >
              See all results
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  );
}
