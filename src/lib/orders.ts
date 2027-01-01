import { revalidatePath, revalidateTag } from "next/cache";
import {
  metadataOrderId,
  nairaToKobo,
  paystackReady,
  verifyPaystackTransaction,
} from "./paystack";
import { getStore, updateStore } from "./store";
import type { Order, PaymentStatus, Store } from "./types";

export function orderPaymentStatus(order: Order): PaymentStatus | null {
  if (order.payment !== "paystack") return null;
  return order.paymentStatus ?? "pending";
}

export function findOrderByReference(store: Store, reference: string) {
  return store.orders.find(
    (order) =>
      order.paystackReference === reference || order.paystackReferences?.includes(reference),
  );
}

export function releaseOrderStock(store: Store, order: Order) {
  if (order.stockReleased) return;
  for (const item of order.items) {
    const product = store.products.find((entry) => entry.id === item.productId);
    const size = product?.sizes.find((entry) => entry.size === item.size);
    if (size) size.stock += item.qty;
  }
  order.stockReleased = true;
}

export function reserveOrderStock(store: Store, order: Order) {
  if (!order.stockReleased) return "";
  for (const item of order.items) {
    const product = store.products.find((entry) => entry.id === item.productId && entry.status === "live");
    const size = product?.sizes.find((entry) => entry.size === item.size);
    if (!product || !size || size.stock < item.qty) {
      return `${item.name} in ${item.size} doesn't have ${item.qty} left.`;
    }
  }
  for (const item of order.items) {
    const product = store.products.find((entry) => entry.id === item.productId)!;
    const size = product.sizes.find((entry) => entry.size === item.size)!;
    size.stock -= item.qty;
  }
  order.stockReleased = false;
  return "";
}

function publishOrders() {
  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
}

export async function attachPaystackReference(orderId: string, reference: string) {
  await updateStore((store) => {
    const order = store.orders.find((item) => item.id === orderId);
    if (!order) return;
    order.paystackReference = reference;
    order.paystackReferences = [...new Set([...(order.paystackReferences ?? []), reference])];
    if (order.paymentStatus !== "paid") order.paymentStatus = "pending";
  });
}

export async function markPaystackPaid(orderId: string, paidAt?: string | null, publish = true) {
  let changed = false;
  await updateStore((store) => {
    const order = store.orders.find((item) => item.id === orderId);
    if (!order || order.payment !== "paystack") return;
    if (order.paymentStatus === "paid") return;
    if (order.stockReleased) reserveOrderStock(store, order);
    order.paymentStatus = "paid";
    order.paidAt = paidAt || new Date().toISOString();
    if (order.status === "placed") order.status = "confirmed";
    changed = true;
  });
  if (changed && publish) publishOrders();
}

export async function markPaystackFailed(orderId: string, publish = true) {
  let changed = false;
  await updateStore((store) => {
    const order = store.orders.find((item) => item.id === orderId);
    if (!order || order.payment !== "paystack" || order.paymentStatus === "paid") return;
    if (order.paymentStatus === "failed" && order.stockReleased) return;
    releaseOrderStock(store, order);
    order.paymentStatus = "failed";
    changed = true;
  });
  if (changed && publish) publishOrders();
}

export async function settlePaystackReference(reference: string, publish = true) {
  const trimmed = reference.trim();
  if (!trimmed) return { orderId: null as string | null, status: "missing" as const };

  const store = await getStore();
  let order = findOrderByReference(store, trimmed);

  if (!paystackReady()) {
    return {
      orderId: order?.id ?? null,
      status: order ? (orderPaymentStatus(order) ?? "pending") : "missing",
    };
  }

  let verified;
  try {
    verified = await verifyPaystackTransaction(trimmed);
  } catch {
    return {
      orderId: order?.id ?? null,
      status: (order ? orderPaymentStatus(order) : "pending") ?? "pending",
    };
  }

  if (!order) {
    const orderId = metadataOrderId(verified.metadata);
    order = store.orders.find((item) => item.id === orderId);
  }
  if (!order || order.payment !== "paystack") {
    return { orderId: null, status: "missing" as const };
  }

  if (order.paymentStatus === "paid") {
    return { orderId: order.id, status: "paid" as const };
  }

  const amountMatches =
    verified.amount === nairaToKobo(order.total) && verified.currency.toUpperCase() === "NGN";

  if (verified.status === "success" && amountMatches && verified.reference === trimmed) {
    await markPaystackPaid(order.id, verified.paidAt, publish);
    return { orderId: order.id, status: "paid" as const };
  }

  if (verified.status === "failed" || verified.status === "reversed") {
    await markPaystackFailed(order.id, publish);
    return { orderId: order.id, status: "failed" as const };
  }

  return { orderId: order.id, status: "pending" as const };
}
