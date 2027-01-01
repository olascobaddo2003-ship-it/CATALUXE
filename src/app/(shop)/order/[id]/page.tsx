import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { bankReady, brand } from "@/lib/brand";
import { formatMoney } from "@/lib/format";
import { orderPaymentStatus, settlePaystackReference } from "@/lib/orders";
import { paystackReady } from "@/lib/paystack";
import { getStore } from "@/lib/store";
import { ClearCartOnPaid, PaystackOrderActions, PendingPaymentWatch } from "./order-payment";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage(props: PageProps<"/order/[id]">) {
  return (
    <Suspense fallback={<p className="page-shell py-12 text-sm text-mute">Opening the order…</p>}>
      <OrderBody {...props} />
    </Suspense>
  );
}

async function OrderBody({
  params,
  searchParams,
}: PageProps<"/order/[id]">) {
  await connection();
  const { id } = await params;
  const query = await searchParams;
  const retry = Array.isArray(query.retry) ? query.retry[0] : query.retry;
  const store = await getStore();
  let order = store.orders.find((item) => item.id === id);
  if (!order) notFound();

  if (order.payment === "paystack" && order.paymentStatus !== "paid" && order.paystackReference && paystackReady()) {
    await settlePaystackReference(order.paystackReference, false);
    const refreshed = await getStore();
    order = refreshed.orders.find((item) => item.id === id) ?? order;
  }

  const payStatus = orderPaymentStatus(order);
  const retryNote =
    retry === "stock"
      ? "Those sizes are no longer available, so this payment cannot be restarted."
      : retry === "failed"
        ? "Paystack could not start another payment. Try again in a moment."
        : "";

  const kicker =
    order.payment === "paystack"
      ? payStatus === "paid"
        ? "Payment received"
        : payStatus === "failed"
          ? "Payment failed"
          : "Payment pending"
      : "Order placed";

  const intro =
    order.payment === "pod"
      ? `We'll call ${order.customer.phone} before the rider leaves. Have ${formatMoney(order.total)} ready.`
      : order.payment === "paystack"
        ? payStatus === "paid"
          ? "Paystack confirmed this payment. We ship once the studio packs the order."
          : payStatus === "failed"
            ? "This Paystack payment did not go through. Your bag is still saved if you want to try again."
            : "We are waiting for Paystack to confirm this payment. This page updates when it lands."
        : bankReady()
          ? "Transfer the total and use the order number as the reference. We ship once it lands."
          : `We'll email ${order.customer.email} with the account details. Quote ${order.number}.`;

  return (
    <article className="page-shell py-12 lg:py-16">
      <ClearCartOnPaid paid={payStatus === "paid"} />
      <PendingPaymentWatch active={payStatus === "pending"} />
      <p className="kicker">{kicker}</p>
      <h1 className="display mt-3 text-5xl text-navy lg:text-7xl">{order.number}</h1>
      <p className="mt-4 max-w-lg text-sm leading-6 text-ink/80">{intro}</p>
      {retryNote ? (
        <p role="alert" className="mt-4 max-w-lg border border-navy bg-card px-4 py-3 text-sm">
          {retryNote}
        </p>
      ) : null}

      {order.payment === "paystack" ? (
        <dl className="panel mt-8 max-w-sm space-y-2 p-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Method</dt>
            <dd>Paystack</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Status</dt>
            <dd className="capitalize">{payStatus}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-mute">Amount</dt>
            <dd className="tabular-nums">{formatMoney(order.total)}</dd>
          </div>
          {order.paystackReference ? (
            <div className="flex justify-between gap-4">
              <dt className="text-mute">Reference</dt>
              <dd className="break-all text-right">{order.paystackReference}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      {order.payment === "paystack" && payStatus ? (
        <PaystackOrderActions orderId={order.id} status={payStatus} paystackReady={paystackReady()} />
      ) : null}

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
