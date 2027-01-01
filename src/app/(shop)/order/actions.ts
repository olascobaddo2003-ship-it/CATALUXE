"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  attachPaystackReference,
  orderPaymentStatus,
  reserveOrderStock,
  settlePaystackReference,
} from "@/lib/orders";
import {
  initializePaystackTransaction,
  nairaToKobo,
  newPaystackReference,
  paystackReady,
  siteUrl,
} from "@/lib/paystack";
import { getStore, updateStore } from "@/lib/store";

export async function refreshPaystackPayment(orderId: string) {
  const store = await getStore();
  const order = store.orders.find((item) => item.id === orderId);
  if (!order || order.payment !== "paystack" || !order.paystackReference) {
    redirect(order ? `/order/${order.id}` : "/shop");
  }
  await settlePaystackReference(order.paystackReference);
  revalidatePath(`/order/${order.id}`);
  redirect(`/order/${order.id}`);
}

export async function retryPaystackPayment(orderId: string) {
  if (!paystackReady()) {
    redirect(`/order/${orderId}`);
  }

  const store = await getStore();
  const current = store.orders.find((item) => item.id === orderId);
  if (!current || current.payment !== "paystack") redirect("/shop");
  if (orderPaymentStatus(current) === "paid") redirect(`/order/${orderId}`);

  if (current.paystackReference) {
    const settled = await settlePaystackReference(current.paystackReference);
    if (settled.status === "paid") redirect(`/order/${orderId}`);
  }

  let failure = "";
  let email = current.customer.email;
  let total = current.total;
  let number = current.number;

  await updateStore((draft) => {
    const order = draft.orders.find((item) => item.id === orderId);
    if (!order || order.payment !== "paystack" || order.paymentStatus === "paid") {
      failure = "This order cannot be paid again.";
      return;
    }
    failure = reserveOrderStock(draft, order);
    if (failure) return;
    order.paymentStatus = "pending";
    if (order.status === "cancelled") order.status = "placed";
    email = order.customer.email;
    total = order.total;
    number = order.number;
  });

  if (failure) redirect(`/order/${orderId}?retry=stock`);

  const reference = newPaystackReference(number);
  try {
    const started = await initializePaystackTransaction({
      email,
      amountKobo: nairaToKobo(total),
      reference,
      callbackUrl: `${siteUrl()}/api/paystack/callback`,
      metadata: {
        order_id: orderId,
        order_number: number,
        custom_fields: [{ display_name: "Order", variable_name: "order_number", value: number }],
      },
    });
    await attachPaystackReference(orderId, started.reference || reference);
    redirect(started.authorizationUrl);
  } catch {
    redirect(`/order/${orderId}?retry=failed`);
  }
}
