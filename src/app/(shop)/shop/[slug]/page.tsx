import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToBag } from "@/components/add-to-bag";
import { FavoriteButton } from "@/components/favorite-button";
import { Gallery } from "@/components/gallery";
import { ProductCard } from "@/components/product-card";
import { brand, whatsappHref } from "@/lib/brand";
import { dropOf, getCatalog } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { products } = await getCatalog();
  const product = products.find((item) => item.slug === slug);
  return { title: product?.name ?? "Piece" };
}

export default function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <Suspense fallback={null}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: { params: PageProps<"/shop/[slug]">["params"] }) {
  const { slug } = await params;
  const { products, drops } = await getCatalog();
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const drop = dropOf(drops, product.dropId);
  const related = products.filter((item) => item.id !== product.id && item.dropId === product.dropId).slice(0, 4);

  return (
    <article className="page-shell py-10 lg:py-16">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <Gallery images={product.images} plate={product.plate} name={product.name} />
        </div>
        <div className="lg:col-span-5 lg:sticky lg:top-32 lg:self-start">
          {drop ? (
            <Link href={`/drops/${drop.slug}`} className="kicker">
              {drop.name}
            </Link>
          ) : null}
          <div className="mt-3 flex items-start justify-between gap-4">
            <h1 className="display text-4xl text-navy lg:text-5xl">{product.name}</h1>
            <FavoriteButton product={product} />
          </div>
          <p className="mt-4 text-sm tracking-[0.14em] text-mute uppercase">{product.color}</p>
          <p className="mt-4 text-xl text-navy">{product.enquire ? "Price on request" : formatMoney(product.price)}</p>
          <p className="mt-6 max-w-md text-sm leading-7 text-ink/80">{product.description}</p>
          <div className="mt-8">
            {product.enquire ? (
              <a
                href={whatsappHref(`Hello ${brand.name}, I would like the ${product.name}.`)}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost w-full"
              >
                Ask on WhatsApp
              </a>
            ) : (
              <AddToBag product={product} />
            )}
          </div>
          <dl className="panel mt-10 space-y-5 p-5 text-sm">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-mute">Cloth</dt>
              <dd className="mt-1 leading-6">{product.details}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-mute">Shipping</dt>
              <dd className="mt-1 leading-6">Lagos in 1–3 days, ₦3,500. Other cities 3–6 days, ₦6,500. Free over ₦150,000.</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-mute">Payment</dt>
              <dd className="mt-1 leading-6">Paystack or bank transfer. Transfer details go out with the order number.</dd>
            </div>
          </dl>
        </div>
      </div>
      {related.length ? (
        <section className="mt-20">
          <p className="kicker">The collection</p>
          <h2 className="display mt-3 text-3xl text-navy lg:text-4xl">Also in the collection</h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {related.map((item) => (
              <li key={item.id}>
                <ProductCard product={item} drop={drop} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
