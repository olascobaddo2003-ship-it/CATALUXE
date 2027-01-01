import type { Metadata } from "next";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <section className="px-5 py-12 lg:px-8 lg:py-16">
      <h1 className="font-display text-5xl leading-none lg:text-7xl">Checkout</h1>
      <CheckoutForm />
    </section>
  );
}
