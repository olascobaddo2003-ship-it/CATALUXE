"use server";

import { revalidatePath, updateTag } from "next/cache";
import { shippingFee } from "@/lib/format";
import { attachPaystackReference, releaseOrderStock } from "@/lib/orders";
import {
  initializePaystackTransaction,
  nairaToKobo,
  newPaystackReference,
  paystackReady,
  siteUrl,
} from "@/lib/paystack";
import { STATES } from "@/lib/states";
import { updateStore } from "@/lib/store";
import type { ActionState, Order, OrderItem } from "@/lib/types";

function text(formData: FormData, key: string, max: number) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

function publishCatalog() {
  updateTag("catalog");
  revalidatePath("/", "layout");
}

export async function placeOrder(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = text(formData, "name", 80);
  const email = text(formData, "email", 120);
  const phone = text(formData, "phone", 30);
  const address = text(formData, "address", 180);
  const city = text(formData, "city", 60);
  const state = text(formData, "state", 40);
  const notes = text(formData, "notes", 400);
  const payment = text(formData, "payment", 20);

  if (name.length < 2) return { ok: false, error: "Add the name for the order." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Add a real email." };
  if (phone.replace(/\D/g, "").length < 7) return { ok: false, error: "Add a phone number." };
  if (address.length < 6) return { ok: false, error: "Add a delivery address." };
  if (city.length < 2) return { ok: false, error: "Add a city." };
  if (!STATES.includes(state as (typeof STATES)[number])) return { ok: false, error: "Choose a state." };
  if (payment !== "transfer" && payment !== "paystack") {
    return { ok: false, error: "Choose Paystack or bank transfer." };
  }
  if (payment === "paystack" && !paystackReady()) {
    return { ok: false, error: "Paystack is not available right now. Pay by bank transfer." };
  }

  const ids = formData.getAll("productId").map(String);
  const sizes = formData.getAll("size").map(String);
  const qtys = formData.getAll("qty").map((value) => Math.floor(Number(value)));
  if (!ids.length || ids.length !== sizes.length || ids.length !== qtys.length) {
    return { ok: false, error: "Your bag is empty." };
  }

  let orderId = "";
  let orderNumber = "";
  let orderTotal = 0;
  let failure = "";

  await updateStore((store) => {
    const picked: { product: (typeof store.products)[number]; size: string; qty: number }[] = [];
    for (let index = 0; index < ids.length; index += 1) {
      const qty = qtys[index];
      if (!Number.isFinite(qty) || qty < 1 || qty > 10) {
        failure = "Check the quantities in your bag.";
        return;
      }
      const product = store.products.find((item) => item.id === ids[index] && item.status === "live");
      if (!product) {
        failure = "A piece in your bag is no longer available.";
        return;
      }
      const size = product.sizes.find((item) => item.size === sizes[index]);
      if (!size || size.stock < qty) {
        failure = `${product.name} in ${sizes[index]} doesn't have ${qty} left.`;
        return;
      }
      const already = picked
        .filter((item) => item.product.id === product.id && item.size === size.size)
        .reduce((sum, item) => sum + item.qty, 0);
      if (size.stock < qty + already) {
        failure = `${product.name} in ${size.size} doesn't have enough left.`;
        return;
      }
      picked.push({ product, size: size.size, qty });
    }

    const items: OrderItem[] = picked.map((item) => {
      const size = item.product.sizes.find((entry) => entry.size === item.size)!;
      size.stock -= item.qty;
      return {
        productId: item.product.id,
        name: item.product.name,
        color: item.product.color,
        size: item.size,
        qty: item.qty,
        price: item.product.price,
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = shippingFee(subtotal, state);
    store.seq += 1;
    const order: Order = {
      id: crypto.randomUUID(),
      number: `CLX-${store.seq}`,
      createdAt: new Date().toISOString(),
      status: "placed",
      payment: payment === "paystack" ? "paystack" : "transfer",
      paymentStatus: payment === "paystack" ? "pending" : undefined,
      customer: { name, email, phone, address, city, state, notes },
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
    };
    store.orders.unshift(order);
    orderId = order.id;
    orderNumber = order.number;
    orderTotal = order.total;
  });

  if (failure || !orderId) return { ok: false, error: failure || "Could not place the order." };
  publishCatalog();

  if (payment !== "paystack") return { ok: true, id: orderId };

  const reference = newPaystackReference(orderNumber);
  try {
    const started = await initializePaystackTransaction({
      email,
      amountKobo: nairaToKobo(orderTotal),
      reference,
      callbackUrl: `${siteUrl()}/api/paystack/callback`,
      metadata: {
        order_id: orderId,
        order_number: orderNumber,
        custom_fields: [
          { display_name: "Order", variable_name: "order_number", value: orderNumber },
        ],
      },
    });
    await attachPaystackReference(orderId, started.reference || reference);
    return { ok: true, id: orderId, redirect: started.authorizationUrl };
  } catch {
    await updateStore((store) => {
      const order = store.orders.find((item) => item.id === orderId);
      if (!order || order.paymentStatus === "paid") return;
      releaseOrderStock(store, order);
      order.paymentStatus = "failed";
      order.status = "cancelled";
    });
    publishCatalog();
    return { ok: false, error: "Paystack could not start this payment. Try again, or pay by bank transfer." };
  }
}
