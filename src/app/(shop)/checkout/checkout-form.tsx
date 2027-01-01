"use client";

import { useActionState, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { bankReady } from "@/lib/brand";
import { FREE_SHIPPING_OVER, formatMoney, shippingFee } from "@/lib/format";
import { STATES } from "@/lib/states";
import { useCart } from "@/components/cart-provider";
import { placeOrder } from "./actions";

const field =
  "mt-2 h-12 w-full border border-line bg-transparent px-3 text-sm outline-none focus:border-ink";
const label = "block text-[11px] uppercase tracking-[0.18em] text-mute";

function subscribeToNothing() {
  return () => {};
}

export function CheckoutForm() {
  const ready = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const { lines, subtotal, clear } = useCart();
  const router = useRouter();
  const [state, action, pending] = useActionState(placeOrder, null);
  const [region, setRegion] = useState("Lagos");
  const shipping = useMemo(() => shippingFee(subtotal, region), [subtotal, region]);

  useEffect(() => {
    if (!state?.ok || !state.id) return;
    clear();
    router.push(`/order/${state.id}`);
  }, [state, clear, router]);

  if (!ready) {
    return <p className="mt-8 text-sm text-mute">Opening your bag…</p>;
  }

  if (lines.length === 0) {
    return <p className="mt-8 text-sm text-mute">Your bag is empty.</p>;
  }

  return (
    <form action={action} className="mt-10 grid gap-12 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-7">
        {state && !state.ok ? (
          <p role="alert" className="border border-heat px-4 py-3 text-sm">
            {state.error}
          </p>
        ) : null}
        <fieldset className="grid gap-5 sm:grid-cols-2">
          <legend className="mb-4 text-xs uppercase tracking-[0.2em]">Delivery</legend>
          <label className={`${label} sm:col-span-2`}>
            Full name
            <input name="name" required autoComplete="name" className={field} />
          </label>
          <label className={label}>
            Email
            <input name="email" type="email" required autoComplete="email" className={field} />
          </label>
          <label className={label}>
            Phone
            <input name="phone" type="tel" required autoComplete="tel" className={field} />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Address
            <input name="address" required autoComplete="street-address" className={field} />
          </label>
          <label className={label}>
            City
            <input name="city" required autoComplete="address-level2" className={field} />
          </label>
          <label className={label}>
            State
            <select
              name="state"
              className={field}
              value={region}
              onChange={(event) => setRegion(event.target.value)}
            >
              {STATES.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className={`${label} sm:col-span-2`}>
            Note for the studio
            <textarea name="notes" rows={3} className={`${field} h-auto py-3`} />
          </label>
        </fieldset>

        <fieldset>
          <legend className="text-xs uppercase tracking-[0.2em]">Payment</legend>
          <input type="hidden" name="payment" value="transfer" />
          <p className="mt-4 max-w-md text-sm leading-6">
            {bankReady()
              ? "Bank transfer. Account details land on the confirmation. Use the order number as the reference."
              : "Bank transfer. We'll email the account and ask you to quote the order number."}
          </p>
        </fieldset>
      </div>

      <aside className="h-fit border border-line p-5 lg:col-span-4 lg:col-start-9">
        <ul className="space-y-3 text-sm">
          {lines.map((line) => (
            <li key={`${line.productId}-${line.size}`} className="flex justify-between gap-4">
              <span>
                {line.name}
                <span className="block text-xs text-mute">
                  {line.size} × {line.qty}
                </span>
              </span>
              <span className="tabular-nums">{formatMoney(line.price * line.qty)}</span>
              <input type="hidden" name="productId" value={line.productId} />
              <input type="hidden" name="size" value={line.size} />
              <input type="hidden" name="qty" value={line.qty} className="hidden" />
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{formatMoney(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Shipping</dt>
            <dd className="tabular-nums">{shipping === 0 ? "Free" : formatMoney(shipping)}</dd>
          </div>
          <div className="flex justify-between pt-2 text-base">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatMoney(subtotal + shipping)}</dd>
          </div>
        </dl>
        {subtotal < FREE_SHIPPING_OVER ? (
          <p className="mt-3 text-xs text-mute">
            {formatMoney(FREE_SHIPPING_OVER - subtotal)} away from free shipping.
          </p>
        ) : (
          <p className="mt-3 text-xs text-mute">Shipping is on the house.</p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="mt-6 flex h-12 w-full items-center justify-center bg-ink text-xs uppercase tracking-[0.2em] text-paper hover:bg-[#322e29] disabled:opacity-60"
        >
          {pending ? "Placing…" : "Place order"}
        </button>
      </aside>
    </form>
  );
}
