import type { Metadata } from "next";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <section className="page-shell py-12 lg:py-16">
      <p className="kicker">Almost there</p>
      <h1 className="display mt-3 text-5xl text-navy lg:text-7xl">Checkout</h1>
      <CheckoutForm />
    </section>
  );
}
