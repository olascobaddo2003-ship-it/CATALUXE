import Link from "next/link";
import { formatMoney } from "@/lib/format";
import { getStore } from "@/lib/store";

export default async function OrdersPage() {
  const store = await getStore();
  return (
    <section>
      <h1 className="font-display text-5xl uppercase leading-none">Orders</h1>
      {store.orders.length === 0 ? (
        <p className="mt-8 text-sm text-mute">No orders yet.</p>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {store.orders.map((order) => (
            <li key={order.id}>
              <Link href={`/admin/orders/${order.id}`} className="grid grid-cols-2 gap-2 py-4 text-sm sm:grid-cols-4">
                <span>{order.number}</span>
                <span>{order.customer.name}</span>
                <span className="uppercase tracking-[0.12em] text-mute">{order.status}</span>
                <span className="tabular-nums sm:text-right">{formatMoney(order.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
