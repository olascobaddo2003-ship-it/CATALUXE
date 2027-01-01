import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bankReady, brand } from "@/lib/brand";
import { formatMoney } from "@/lib/format";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({ params }: PageProps<"/order/[id]">) {
  const { id } = await params;
  const store = await getStore();
  const order = store.orders.find((item) => item.id === id);
  if (!order) notFound();

  return (
    <article className="page-shell py-12 lg:py-16">
      <p className="kicker">Order placed</p>
      <h1 className="display mt-3 text-5xl text-navy lg:text-7xl">{order.number}</h1>
      <p className="mt-4 max-w-lg text-sm leading-6 text-ink/80">
        {order.payment === "pod"
          ? `We'll call ${order.customer.phone} before the rider leaves. Have ${formatMoney(order.total)} ready.`
          : bankReady()
            ? "Transfer the total and use the order number as the reference. We ship once it lands."
            : `We'll email ${order.customer.email} with the account details. Quote ${order.number}.`}
      </p>

      {order.payment === "transfer" && bankReady() ? (
        <dl className="panel mt-8 max-w-sm space-y-2 p-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Bank</dt>
            <dd>{brand.bank.bankName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Name</dt>
            <dd>{brand.bank.accountName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Account</dt>
            <dd className="tabular-nums">{brand.bank.accountNumber}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Amount</dt>
            <dd className="tabular-nums">{formatMoney(order.total)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Reference</dt>
            <dd>{order.number}</dd>
          </div>
        </dl>
      ) : null}

      <ul className="mt-10 max-w-lg divide-y divide-line border-y border-line">
        {order.items.map((item) => (
          <li key={`${item.productId}-${item.size}`} className="flex justify-between gap-4 py-4 text-sm">
            <span>
              {item.name}
              <span className="block text-xs text-mute">
                {item.color} / {item.size} × {item.qty}
              </span>
            </span>
            <span className="tabular-nums">{formatMoney(item.price * item.qty)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 max-w-lg space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>Shipping to {order.customer.city}</dt>
          <dd className="tabular-nums">{order.shipping === 0 ? "Free" : formatMoney(order.shipping)}</dd>
        </div>
        <div className="flex justify-between text-base text-navy">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatMoney(order.total)}</dd>
        </div>
      </dl>
      <p className="mt-8 text-sm text-mute">
        {order.customer.address}, {order.customer.city}, {order.customer.state}
      </p>
      <Link href="/shop" className="btn btn-ghost mt-8">
        Back to the shop
      </Link>
    </article>
  );
}
