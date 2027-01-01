import Link from "next/link";
import { HomeHero, type HeroSlide } from "@/components/home-hero";
import { ProductCard } from "@/components/product-card";
import { ProductMedia } from "@/components/media";
import { getCatalog, piecesIn } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { CATEGORIES } from "@/lib/types";

const promises = [
  { title: "Bank transfer", detail: "Before we ship", icon: "shield" },
  { title: "From the house", detail: "Cataluxe", icon: "tag" },
  { title: "Delivered to you", detail: "Across Nigeria", icon: "truck" },
  { title: "Order on WhatsApp", detail: "Same catalog, in a chat", icon: "chat" },
] as const;

const ticker = [
  "Unleash your strength",
  "Unleash your luxury",
  "New clothes just landed",
  "Established 2025",
  "Free shipping over ₦150,000",
];

export default async function HomePage() {
  const { products, drops } = await getCatalog();
  const live = drops.find((drop) => drop.status === "live") ?? drops[0];
  const featured = live ? piecesIn(products, live.id) : products;
  const arrivals = featured.slice(0, 8);
  const edit = featured.find((product) => product.slug === "cataluxe-premium-tracksuit") ?? featured[8];
  const tiles = CATEGORIES.map((item) => ({
    ...item,
    count: featured.filter((product) => product.category === item.id).length,
    product: featured.find((product) => product.category === item.id),
  })).filter((tile) => tile.product);

  const slides: HeroSlide[] = [
    {
      id: "crew",
      kicker: "Est. 2025",
      title: "Unleash your strength,",
      accent: "Unleash your luxury.",
      text: "Caps, tees, and sets from the house. Priced here, and delivered across Nigeria.",
      href: "/shop",
      image: "/campaign/crew.jpg",
      alt: "Cataluxe crew in script snapbacks",
    },
    {
      id: "board",
      kicker: "Est. 2025",
      title: "Unleash your strength,",
      accent: "Unleash your luxury.",
      text: "The collection on the board is the collection in the shop.",
      href: featured[0] ? `/shop/${featured[0].slug}` : "/shop",
      image: "/campaign/billboard.jpg",
      alt: "Cataluxe billboard",
    },
  ];

  return (
    <>
      <HomeHero slides={slides} />

      <ul className="grid bg-navy text-white sm:grid-cols-2 lg:grid-cols-4">
        {promises.map((item) => (
          <li key={item.title} className="flex items-center gap-4 border-white/15 px-6 py-5 sm:border-r sm:last:border-r-0">
            <PromiseIcon name={item.icon} />
            <div>
              <p className="text-[12px] font-bold tracking-[0.08em] uppercase">{item.title}</p>
              <p className="mt-0.5 text-[13px] text-white/70">{item.detail}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="overflow-hidden bg-[#fff8f2]">
        <div className="marquee flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center">
              {ticker.map((line) => (
                <li
                  key={`${copy}-${line}`}
                  className="flex items-center gap-3 px-3 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-navy uppercase"
                >
                  <span className="text-orange" aria-hidden="true">
                    ●
                  </span>
                  {line}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {arrivals.length ? (
        <section className="px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[12px] font-bold tracking-[0.18em] text-orange uppercase">Just landed</p>
              <h2 className="mt-2 font-display text-4xl lg:text-5xl">New arrivals</h2>
              <p className="mt-2 max-w-xl text-sm text-[#666]">
                Fresh pieces from the house, ready to order.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex h-10 items-center border border-orange px-5 text-[12px] font-bold tracking-[0.12em] text-orange uppercase"
            >
              View all new arrivals
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {arrivals.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} fresh />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tiles.length ? (
        <section className="bg-[#fafafa] px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
          <p className="text-[12px] font-bold tracking-[0.18em] text-orange uppercase">Shop by category</p>
          <h2 className="mt-2 font-display text-4xl lg:text-5xl">Find what defines you</h2>
          <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {tiles.map((tile) => (
              <li key={tile.id}>
                <Link href={`/shop?category=${tile.id}`} className="group block bg-white">
                  <span className="relative block aspect-[4/5] bg-[#f3f3f3]">
                    <ProductMedia images={tile.product!.images} plate={tile.product!.plate} alt="" />
                  </span>
                  <span className="block px-4 py-4">
                    <span className="block font-display text-2xl">{tile.label}</span>
                    <span className="mt-1 block text-sm text-[#666]">
                      {tile.count} {tile.count === 1 ? "piece" : "pieces"}
                    </span>
                    <span className="mt-3 block text-[12px] font-bold tracking-[0.12em] text-orange uppercase">
                      Shop now
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {edit ? (
        <section className="grid bg-[#111] text-white lg:grid-cols-2">
          <Link href={`/shop/${edit.slug}`} className="relative min-h-[420px] bg-[#1c1c1c]">
            <span className="sr-only">{edit.name}</span>
            <span className="absolute inset-8">
              <ProductMedia images={edit.images} plate={edit.plate} alt="" sizes="(min-width: 1024px) 50vw, 100vw" />
            </span>
          </Link>
          <div className="flex flex-col justify-center px-6 py-14 lg:px-16">
            <p className="text-[12px] font-bold tracking-[0.18em] text-orange uppercase">From the house</p>
            <h2 className="mt-3 font-display text-4xl lg:text-6xl">{edit.name}</h2>
            <p className="mt-3 text-sm tracking-[0.12em] uppercase">{edit.color}</p>
            <p className="mt-5 text-lg font-semibold">{edit.enquire ? "Price on request" : formatMoney(edit.price)}</p>
            <Link
              href={`/shop/${edit.slug}`}
              className="mt-8 inline-flex h-11 w-fit items-center bg-orange px-6 text-[12px] font-bold tracking-[0.14em] text-white uppercase"
            >
              Shop this piece
            </Link>
          </div>
        </section>
      ) : null}

    </>
  );
}

function PromiseIcon({ name }: { name: (typeof promises)[number]["icon"] }) {
  const common = "h-7 w-7 shrink-0 text-orange";
  if (name === "shield") {
    return (
      <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 9 4.2-1.8 7-4.8 7-9V6l-7-3z" />
        <path d="m8.5 12 2.2 2.2L15.5 9.5" />
      </svg>
    );
  }
  if (name === "tag") {
    return (
      <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M3 12 12 3h7v7l-9 9-7-7z" />
        <circle cx="16" cy="8" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (name === "truck") {
    return (
      <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z" />
        <circle cx="7" cy="18" r="1.6" />
        <circle cx="17" cy="18" r="1.6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M5 6h10a4 4 0 0 1 4 4v7H8a3 3 0 0 1-3-3V6z" />
      <path d="M8 17v2M16 17v2" />
    </svg>
  );
}
