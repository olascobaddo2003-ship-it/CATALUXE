import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { paystackReady } from "@/lib/paystack";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout" };

async function CheckoutBody() {
  await connection();
  return <CheckoutForm paystackReady={paystackReady()} />;
}

export default function CheckoutPage() {
  return (
    <section className="page-shell py-12 lg:py-16">
      <p className="kicker">Almost there</p>
      <h1 className="display mt-3 text-5xl text-navy lg:text-7xl">Checkout</h1>
      <Suspense fallback={<p className="mt-8 text-sm text-mute">Opening your bag…</p>}>
        <CheckoutBody />
      </Suspense>
    </section>
  );
}
