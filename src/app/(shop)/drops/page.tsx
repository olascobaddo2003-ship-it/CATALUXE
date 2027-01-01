import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog, piecesIn } from "@/lib/catalog";

export const metadata: Metadata = { title: "Drops" };

export default async function DropsPage() {
  const { drops, products } = await getCatalog();
  return (
    <section className="px-5 py-12 lg:px-8 lg:py-16">
      <p className="text-[11px] tracking-[0.22em] text-mute uppercase">The house</p>
      <h1 className="mt-3 font-display text-5xl leading-none lg:text-7xl">Collections</h1>
      <ul className="mt-12 divide-y divide-line border-y border-line">
        {drops.map((drop) => {
          const count = piecesIn(products, drop.id).length;
          return (
            <li key={drop.id}>
              <Link href={`/drops/${drop.slug}`} className="grid gap-3 py-8 lg:grid-cols-12 lg:items-end">
                <p className="font-display text-5xl leading-none lg:col-span-2 lg:text-6xl">{drop.code}</p>
                <div className="lg:col-span-6">
                  <p className="font-display text-4xl leading-none lg:text-5xl">{drop.name}</p>
                  <p className="mt-3 max-w-md text-sm text-mute">{drop.story}</p>
                </div>
                <p className="text-xs uppercase tracking-[0.16em] text-mute lg:col-span-2">
                  {drop.status === "upcoming" ? "Soon" : drop.status === "live" ? "Live" : "Archive"}
                </p>
                <p className="text-xs uppercase tracking-[0.16em] lg:col-span-2 lg:text-right">
                  {drop.status === "upcoming" ? "In the studio" : `${count} pieces`}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
