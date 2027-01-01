import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { ProductMedia } from "@/components/media";
import { getCatalog, piecesIn } from "@/lib/catalog";

export async function generateStaticParams() {
  const { drops } = await getCatalog();
  return drops.map((drop) => ({ slug: drop.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/drops/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { drops } = await getCatalog();
  const drop = drops.find((item) => item.slug === slug);
  return { title: drop?.name ?? "Collection" };
}

export default function DropPage({ params }: PageProps<"/drops/[slug]">) {
  return (
    <Suspense fallback={null}>
      <DropDetails params={params} />
    </Suspense>
  );
}

async function DropDetails({ params }: { params: PageProps<"/drops/[slug]">["params"] }) {
  const { slug } = await params;
  const { drops, products } = await getCatalog();
  const drop = drops.find((item) => item.slug === slug);
  if (!drop) notFound();
  const pieces = piecesIn(products, drop.id);
  const lead = pieces[0];

  return (
    <article>
      <section className="grid lg:grid-cols-2">
        <div className="flex min-h-[50vh] flex-col justify-end px-5 py-12 lg:px-8 lg:py-16">
          <p className="text-xs tracking-[0.28em] uppercase">
            {drop.status === "live" ? "Now" : drop.status === "upcoming" ? "Soon" : "Archive"}
          </p>
          <h1 className="mt-4 font-display text-5xl leading-none lg:text-7xl">{drop.name}</h1>
          <p className="mt-6 max-w-md text-base leading-7">{drop.story}</p>
        </div>
        <div className="relative min-h-80 bg-card">
          {drop.hero ? (
            <Image src={drop.hero} alt="" fill sizes="50vw" className="object-contain" />
          ) : lead ? (
            <ProductMedia images={lead.images} plate={lead.plate} alt={drop.name} />
          ) : null}
        </div>
      </section>
      <section className="px-5 py-14 lg:px-8">
        {pieces.length === 0 ? (
          <p className="text-sm text-mute">Nothing from this collection is on the site yet.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4 lg:gap-x-5">
            {pieces.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} drop={drop} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
