"use client";

import { useActionState, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { bankReady } from "@/lib/brand";
import { FREE_SHIPPING_OVER, formatMoney, shippingFee } from "@/lib/format";
import { STATES } from "@/lib/states";
import { useCart } from "@/components/cart-provider";
import { placeOrder } from "./actions";

const field = "field";
const label = "block text-[11px] uppercase tracking-[0.18em] text-mute";

function subscribeToNothing() {
  return () => {};
}

export function CheckoutForm({ paystackReady }: { paystackReady: boolean }) {
  const ready = useSyncExternalStore(subscribeToNothing, () => true, () => false);
  const { lines, subtotal, clear } = useCart();
  const router = useRouter();
  const [state, action, pending] = useActionState(placeOrder, null);
  const [region, setRegion] = useState("Lagos");
  const [method, setMethod] = useState<"transfer" | "paystack">(paystackReady ? "paystack" : "transfer");
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    notes: "",
  });
  const shipping = useMemo(() => shippingFee(subtotal, region), [subtotal, region]);

  useEffect(() => {
    if (!state?.ok || !state.id) return;
    if (state.redirect) {
      window.location.assign(state.redirect);
      return;
    }
    clear();
    router.push(`/order/${state.id}`);
  }, [state, clear, router]);

  useEffect(() => {
    if (!state || state.ok) return;
    document.getElementById("checkout-error")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [state]);

  if (!ready) {
    return <p className="mt-8 text-sm text-mute">Opening your bag…</p>;
  }

  if (lines.length === 0) {
    return <p className="mt-8 text-sm text-mute">Your bag is empty.</p>;
  }

  const paying = pending || Boolean(state?.ok && state.redirect);

  return (
    <form
      action={action}
      className="mt-10 grid gap-10 lg:grid-cols-12"
      onReset={(event) => event.preventDefault()}
    >
      <div className="space-y-8 lg:col-span-7">
        {state && !state.ok ? (
          <p id="checkout-error" role="alert" className="scroll-mt-28 border border-navy bg-card px-4 py-3 text-sm">
            {state.error}
          </p>
        ) : null}
        <fieldset className="panel grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <legend className="mb-1 px-1 text-xs uppercase tracking-[0.2em]">Delivery</legend>
          <label className={`${label} sm:col-span-2`}>
            Full name
            <input
              name="name"
              required
              autoComplete="name"
              className={field}
              value={customer.name}
              onChange={(event) => setCustomer((current) => ({ ...current, name: event.target.value }))}
            />
          </label>
          <label className={label}>
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className={field}
              value={customer.email}
              onChange={(event) => setCustomer((current) => ({ ...current, email: event.target.value }))}
            />
          </label>
          <label className={label}>
            Phone
            <input
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              className={field}
              value={customer.phone}
              onChange={(event) => setCustomer((current) => ({ ...current, phone: event.target.value }))}
            />
          </label>
          <label className={`${label} sm:col-span-2`}>
            Address
            <input
              name="address"
              required
              autoComplete="street-address"
              className={field}
              value={customer.address}
              onChange={(event) => setCustomer((current) => ({ ...current, address: event.target.value }))}
            />
          </label>
          <label className={label}>
            City
            <input
              name="city"
              required
              autoComplete="address-level2"
              className={field}
              value={customer.city}
              onChange={(event) => setCustomer((current) => ({ ...current, city: event.target.value }))}
            />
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
            <textarea
              name="notes"
              rows={3}
              className={`${field} h-auto py-3`}
              value={customer.notes}
              onChange={(event) => setCustomer((current) => ({ ...current, notes: event.target.value }))}
            />
          </label>
        </fieldset>

        <fieldset className="panel p-5 sm:p-6">
          <legend className="px-1 text-xs uppercase tracking-[0.2em]">Payment</legend>
          <div className="mt-4 grid gap-3">
            {paystackReady ? (
              <label className={`flex cursor-pointer gap-3 border p-4 ${method === "paystack" ? "border-navy bg-paper" : "border-line"}`}>
                <input
                  type="radio"
                  name="payment"
                  value="paystack"
                  checked={method === "paystack"}
                  onChange={() => setMethod("paystack")}
                  className="mt-1"
                />
                <span>
                  <span className="block text-sm">Paystack</span>
                  <span className="mt-1 block text-sm leading-6 text-ink/80">
                    Pay by card, bank, USSD, or transfer. You will finish on Paystack, then return here.
                  </span>
                </span>
              </label>
            ) : (
              <p className="text-sm leading-6 text-ink/80">
                Online card payment is unavailable until Paystack keys are added. Bank transfer still works.
              </p>
            )}
            <label className={`flex cursor-pointer gap-3 border p-4 ${method === "transfer" ? "border-navy bg-paper" : "border-line"}`}>
              <input
                type="radio"
                name="payment"
                value="transfer"
                checked={method === "transfer"}
                onChange={() => setMethod("transfer")}
                className="mt-1"
              />
              <span>
                <span className="block text-sm">Bank transfer</span>
                <span className="mt-1 block text-sm leading-6 text-ink/80">
                  {bankReady()
                    ? "Account details land on the confirmation. Use the order number as the reference."
                    : "We'll email the account and ask you to quote the order number."}
                </span>
              </span>
            </label>
          </div>
        </fieldset>
      </div>

      <aside className="panel h-fit p-6 lg:col-span-4 lg:col-start-9">
        <p className="kicker">Order</p>
        <ul className="mt-4 space-y-3 text-sm">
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
          <div className="flex justify-between pt-2 text-base text-navy">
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
        <button type="submit" disabled={paying} className="btn btn-navy mt-6 w-full disabled:opacity-60">
          {paying ? (method === "paystack" ? "Opening Paystack…" : "Placing…") : method === "paystack" ? "Pay with Paystack" : "Place order"}
        </button>
      </aside>
    </form>
  );
}
