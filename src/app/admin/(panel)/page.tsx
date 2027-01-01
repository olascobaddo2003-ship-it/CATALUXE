import Link from "next/link";
import { formatMoney, stockOf } from "@/lib/format";
import { getStore } from "@/lib/store";
import { listSubscribers } from "@/lib/subscribers";

export default async function StudioPage() {
  const store = await getStore();
  const subscribers = await listSubscribers();
  const open = store.orders.filter((order) => order.status === "placed" || order.status === "confirmed");
  const low = store.products.filter((product) => {
    const stock = stockOf(product.sizes);
    return product.status === "live" && stock > 0 && stock <= 3;
  });

  return (
    <section>
      <p className="text-[11px] uppercase tracking-[0.22em] text-mute">Studio</p>
      <h1 className="mt-3 font-display text-6xl uppercase leading-none">New clothes land here.</h1>
      <p className="mt-4 max-w-xl text-sm leading-6 text-mute">
        Add a piece with its photo, price, and sizes. If it belongs to a new drop, create the drop first and set it to Live.
      </p>
      <Link
        href="/admin/products/new"
        className="mt-8 inline-flex h-12 items-center bg-ink px-6 text-xs uppercase tracking-[0.2em] text-paper hover:bg-[#322e29]"
      >
        Add a piece
      </Link>
      <dl className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Live pieces" value={String(store.products.filter((product) => product.status === "live").length)} />
        <Stat label="Open orders" value={String(open.length)} />
        <Stat label="Low stock" value={String(low.length)} />
        <Stat label="On the list" value={String(subscribers.length)} />
      </dl>
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-xs uppercase tracking-[0.18em] text-mute">Latest orders</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {store.orders.slice(0, 5).map((order) => (
              <li key={order.id}>
                <Link href={`/admin/orders/${order.id}`} className="flex items-center justify-between py-3 text-sm">
                  <span>{order.number}</span>
                  <span className="text-mute">{order.status}</span>
                  <span className="tabular-nums">{formatMoney(order.total)}</span>
                </Link>
              </li>
            ))}
            {store.orders.length === 0 ? <li className="py-4 text-sm text-mute">No orders yet.</li> : null}
          </ul>
        </div>
        <div>
          <h2 className="text-xs uppercase tracking-[0.18em] text-mute">Running low</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {low.map((product) => (
              <li key={product.id} className="flex justify-between py-3 text-sm">
                <span>{product.name}</span>
                <span className="tabular-nums text-mute">{stockOf(product.sizes)} left</span>
              </li>
            ))}
            {low.length === 0 ? <li className="py-4 text-sm text-mute">Stock is fine.</li> : null}
          </ul>
        </div>
      </div>
      <div className="mt-12">
        <h2 className="text-xs uppercase tracking-[0.18em] text-mute">Stay in the loop</h2>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {subscribers.slice(0, 8).map((person) => (
            <li key={person.email} className="py-3 text-sm">
              {person.email}
            </li>
          ))}
          {subscribers.length === 0 ? <li className="py-4 text-sm text-mute">No emails yet.</li> : null}
        </ul>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line p-5">
      <dt className="text-[11px] uppercase tracking-[0.18em] text-mute">{label}</dt>
      <dd className="mt-3 font-display text-5xl leading-none">{value}</dd>
    </div>
  );
}
