import Image from "next/image";
import Link from "next/link";
import { brand, whatsappHref } from "@/lib/brand";
import { CATEGORIES } from "@/lib/types";
import { StayInLoop } from "./stay-in-loop";

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <StayInLoop />
      <div className="bg-[#171934] text-white">
        <div className="grid gap-10 px-6 py-14 text-sm lg:grid-cols-4 lg:px-10">
          <div>
            <Link href="/" className="flex items-center gap-3" aria-label={brand.name}>
              <Image
                src="/brand/logo.png"
                alt=""
                width={473}
                height={492}
                className="h-12 w-auto brightness-0 invert"
              />
              <span className="font-display text-2xl tracking-[0.16em] uppercase">{brand.name}</span>
            </Link>
            <p className="mt-4 max-w-xs leading-6 text-white/70">
              Unleash your strength, unleash your luxury. Established 2025. The collection is priced here and delivered across Nigeria.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-[12px] font-bold tracking-[0.14em] uppercase">Shop</p>
            <Link href="/shop" className="text-white/80">
              New in
            </Link>
            {CATEGORIES.map((item) => (
              <Link key={item.id} href={`/shop?category=${item.id}`} className="text-white/80">
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-[12px] font-bold tracking-[0.14em] uppercase">Help</p>
            <a href={whatsappHref(`Hello ${brand.name}`)} className="text-white/80">
              Chat on WhatsApp
            </a>
            <a href={brand.catalogUrl} target="_blank" rel="noreferrer" className="text-white/80">
              WhatsApp catalog
            </a>
            {brand.lines.map((line) => (
              <a
                key={line.whatsapp}
                href={whatsappHref(`Hello ${brand.name}`, line.whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="text-white/80"
              >
                {line.label}
              </a>
            ))}
            <a href={brand.tiktok} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-white/80">
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="currentColor">
                <path d="M14 4c.4 2.4 1.8 4 4.2 4.2v2.4c-1.4 0-2.7-.4-3.8-1.2v5.8a5.6 5.6 0 1 1-5.6-5.6c.3 0 .6 0 .9.1v2.5a3.1 3.1 0 1 0 2.2 3V4H14z" />
              </svg>
              TikTok
            </a>
            <Link href="/saved" className="text-white/80">
              Saved pieces
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-[12px] font-bold tracking-[0.14em] uppercase">The house</p>
            <Link href="/about" className="text-white/80">
              About
            </Link>
            <p className="text-white/70">Lagos, 1–3 days. Other cities, 3–6.</p>
            <p className="text-white/70">Free shipping over ₦150,000.</p>
            <Link href="/admin" className="text-white/50">
              Studio
            </Link>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3 bg-[#101226] px-6 py-4 text-[11px] tracking-[0.08em] text-white/70 uppercase sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <p>© {brand.name}. All rights reserved.</p>
        <nav className="flex gap-5">
          <Link href="/about">About</Link>
          <a href={brand.catalogUrl} target="_blank" rel="noreferrer">
            WhatsApp catalog
          </a>
          <a href={whatsappHref(`Hello ${brand.name}`)}>Contact</a>
        </nav>
      </div>
    </footer>
  );
}
