"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { brand } from "@/lib/brand";
import { CATEGORIES } from "@/lib/types";
import { SearchField, type SearchHit } from "./search-field";
import { useSaved } from "@/lib/saved";
import { useCart } from "./cart-provider";

const shopLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "New in" },
  ...CATEGORIES.map((item) => ({ href: `/shop?category=${item.id}`, label: item.label })),
  { href: "/about", label: "The house" },
];

export function SiteHeader({ hits }: { hits: SearchHit[] }) {
  const { count, setOpen } = useCart();
  const saved = useSaved();
  const [menu, setMenu] = useState(false);

  return (
    <div className="sticky top-0 z-40">
      <div className="flex h-10 items-center justify-center gap-6 bg-navy px-4 text-center text-[10px] font-semibold tracking-[0.14em] text-white uppercase sm:text-[11px]">
        <span>Delivered across Nigeria</span>
        <span className="hidden sm:inline">Free shipping over ₦150,000</span>
        <a href={brand.catalogUrl} target="_blank" rel="noreferrer" className="hidden md:inline">
          WhatsApp catalog
        </a>
      </div>
      <header className="border-b border-[#ececec] bg-white">
        <div className="flex h-[72px] items-center gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
          <button
            type="button"
            className="text-[12px] font-semibold tracking-[0.14em] uppercase lg:hidden"
            aria-expanded={menu}
            onClick={() => setMenu((open) => !open)}
          >
            {menu ? "Close" : "Menu"}
          </button>
          <Link href="/" className="flex items-center gap-2.5" aria-label={brand.name}>
            <Image src="/brand/logo.png" alt="" width={473} height={492} priority className="h-11 w-auto" />
            <span className="hidden font-display text-[1.35rem] leading-none tracking-[0.18em] uppercase sm:inline">
              {brand.name}
            </span>
          </Link>
          <nav className="hidden flex-1 items-center justify-center gap-6 lg:flex">
            {shopLinks.map((link) => (
              <Link key={link.href} href={link.href} className="text-[12px] font-semibold tracking-[0.12em] uppercase">
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto hidden lg:block">
            <SearchField hits={hits} />
          </div>
          <Link
            href="/saved"
            aria-label={saved.count > 0 ? `Saved pieces, ${saved.count}` : "Saved pieces"}
            className="relative inline-flex h-9 w-9 items-center justify-center"
          >
            <svg viewBox="0 0 24 24" className={`h-5 w-5 ${saved.count > 0 ? "text-orange" : ""}`} aria-hidden="true">
              <path
                d="M12 19.4s-6.4-4-6.4-8.2a3.6 3.6 0 0 1 6.4-1.8 3.6 3.6 0 0 1 6.4 1.8c0 4.2-6.4 8.2-6.4 8.2z"
                fill={saved.count > 0 ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
            {saved.count > 0 ? (
              <span className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-orange px-1 text-[9px] text-white">
                {saved.count}
              </span>
            ) : null}
          </Link>
          <button type="button" className="relative text-[12px] font-semibold tracking-[0.14em] uppercase" onClick={() => setOpen(true)}>
            Bag
            {count > 0 ? (
              <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange px-1 text-[10px] text-white">
                {count}
              </span>
            ) : null}
          </button>
        </div>
        {menu ? (
          <div className="border-t border-[#ececec] px-4 py-6 lg:hidden">
            <div className="mb-6">
              <SearchField hits={hits} wide onPick={() => setMenu(false)} />
            </div>
            <nav className="flex flex-col gap-4">
              {shopLinks.map((link) => (
                <Link key={link.href} href={link.href} className="text-lg font-semibold" onClick={() => setMenu(false)}>
                  {link.label}
                </Link>
              ))}
              <Link href="/saved" className="text-lg font-semibold" onClick={() => setMenu(false)}>
                Saved{saved.count > 0 ? ` (${saved.count})` : ""}
              </Link>
            </nav>
          </div>
        ) : null}
      </header>
    </div>
  );
}
