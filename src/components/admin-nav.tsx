"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { brand } from "@/lib/brand";
import { logout } from "@/app/admin/login/actions";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/products", label: "Pieces" },
  { href: "/admin/drops", label: "Drops" },
  { href: "/admin/orders", label: "Orders" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <header className="border-b border-line">
      <div className="flex items-center justify-between px-5 py-4 lg:px-8">
        <Link href="/admin" className="font-display text-3xl leading-none">
          {brand.name}
        </Link>
        <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.16em]">
          <Link href="/" className="text-mute hover:text-ink">
            View site
          </Link>
          <form action={logout}>
            <button type="submit">Log out</button>
          </form>
        </div>
      </div>
      <nav className="flex gap-5 overflow-x-auto px-5 pb-3 lg:px-8">
        {links.map((link) => {
          const active = pathname === link.href || (link.href !== "/admin" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`text-xs uppercase tracking-[0.16em] ${active ? "text-ink" : "text-mute"}`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
