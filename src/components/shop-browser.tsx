"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CATEGORIES, type Category, type Product } from "@/lib/types";
import { ProductCard } from "./product-card";

export function ShopBrowser({ products }: { products: Product[] }) {
  return (
    <Suspense fallback={<ShopResults products={products} category="all" query="" />}>
      <ShopFromUrl products={products} />
    </Suspense>
  );
}

function ShopFromUrl({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const category = readCategory(params.get("category"));
  const query = params.get("q")?.trim() ?? "";
  return <ShopResults products={products} category={category} query={query} />;
}

function ShopResults({
  products,
  category,
  query,
}: {
  products: Product[];
  category: Category | "all";
  query: string;
}) {
  const searched = query
    ? products.filter((product) =>
        `${product.name} ${product.color}`.toLowerCase().includes(query.toLowerCase()),
      )
    : products;
  const visible = category === "all" ? searched : searched.filter((product) => product.category === category);
  const label = query ? "Search" : (CATEGORIES.find((item) => item.id === category)?.label ?? "The collection");
  const hrefFor = (next: Category | "all") => {
    const params = new URLSearchParams();
    if (next !== "all") params.set("category", next);
    if (query) params.set("q", query);
    const value = params.toString();
    return value ? `/shop?${value}` : "/shop";
  };

  return (
    <section className="px-6 py-12 lg:px-10 lg:py-16">
      <div className="mb-10 flex items-end justify-between gap-6">
        <div>
          <p className="text-[12px] font-bold tracking-[0.16em] text-orange uppercase">Cataluxe</p>
          <h1 className="mt-2 font-display text-5xl lg:text-6xl">{label}</h1>
          {query ? <p className="mt-2 text-sm text-mute">Results for “{query}”</p> : null}
        </div>
        <p className="text-sm text-mute">
          {visible.length} {visible.length === 1 ? "piece" : "pieces"}
        </p>
      </div>
      <div className="mb-12 flex gap-6 overflow-x-auto">
        <Filter href={hrefFor("all")} label="All" active={category === "all"} />
        {CATEGORIES.map((item) => (
          <Filter key={item.id} href={hrefFor(item.id)} label={item.label} active={category === item.id} />
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="py-20 text-sm text-mute">Nothing in this category yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-3 lg:gap-x-6">
          {visible.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function readCategory(value: string | null): Category | "all" {
  return CATEGORIES.some((item) => item.id === value) ? (value as Category) : "all";
}

function Filter({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`shrink-0 pb-1 text-[11px] tracking-[0.18em] uppercase ${
        active ? "border-b-2 border-orange text-ink" : "text-mute"
      }`}
    >
      {label}
    </Link>
  );
}
