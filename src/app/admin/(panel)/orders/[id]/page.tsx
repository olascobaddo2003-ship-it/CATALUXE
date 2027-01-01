import { notFound } from "next/navigation";
import { formatMoney } from "@/lib/format";
import { getStore } from "@/lib/store";
import { setOrderStatus } from "../../actions";

const STATUSES = ["placed", "confirmed", "shipped", "delivered", "cancelled"] as const;

export default async function OrderAdminPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const store = await getStore();
  const order = store.orders.find((item) => item.id === id);
  if (!order) notFound();
  const locked = order.status === "cancelled" || order.status === "delivered";

  return (
    <article className="max-w-2xl">
      <p className="text-[11px] uppercase tracking-[0.22em] text-mute">{order.status}</p>
      <h1 className="mt-3 font-display text-5xl uppercase leading-none">{order.number}</h1>
      <p className="mt-4 text-sm">
        {order.customer.name} · {order.customer.phone}
        <br />
        {order.customer.email}
        <br />
        {order.customer.address}, {order.customer.city}, {order.customer.state}
      </p>
      {order.customer.notes ? <p className="mt-4 text-sm text-mute">Note: {order.customer.notes}</p> : null}
      <p className="mt-4 text-xs uppercase tracking-[0.16em]">
        {order.payment === "pod"
          ? "Pay on delivery"
          : order.payment === "paystack"
            ? `Paystack · ${order.paymentStatus ?? "pending"}`
            : "Bank transfer"}
      </p>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {order.items.map((item) => (
          <li key={`${item.productId}-${item.size}`} className="flex justify-between py-3 text-sm">
            <span>
              {item.name} · {item.size} × {item.qty}
            </span>
            <span className="tabular-nums">{formatMoney(item.price * item.qty)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-right text-sm tabular-nums">
        Shipping {order.shipping === 0 ? "free" : formatMoney(order.shipping)} · Total {formatMoney(order.total)}
      </p>
      {locked ? (
        <p className="mt-8 text-sm text-mute">
          {order.status === "cancelled"
            ? "Cancelled. Those sizes are back on the floor."
            : "Delivered. This order is closed."}
        </p>
      ) : (
        <form action={setOrderStatus} className="mt-8 flex flex-wrap items-end gap-3">
          <input type="hidden" name="id" value={order.id} />
          <label className="text-[11px] uppercase tracking-[0.18em] text-mute">
            Update
            <select name="status" defaultValue={order.status} className="mt-2 block h-12 border border-line bg-transparent px-3 text-sm text-ink">
              {STATUSES.filter((status) => status !== "cancelled" || order.status !== "delivered").map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="h-12 bg-ink px-5 text-xs uppercase tracking-[0.18em] text-paper">
            Save
          </button>
        </form>
      )}
      {!locked ? (
        <p className="mt-3 text-xs text-mute">Cancelling puts the sizes back on the floor. Delivered orders stay closed.</p>
      ) : null}
    </article>
  );
}
