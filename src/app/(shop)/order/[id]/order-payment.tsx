"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart-provider";
import { refreshPaystackPayment, retryPaystackPayment } from "../actions";

export function ClearCartOnPaid({ paid }: { paid: boolean }) {
  const { clear } = useCart();
  useEffect(() => {
    if (paid) clear();
  }, [paid, clear]);
  return null;
}

export function PendingPaymentWatch({ active }: { active: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => router.refresh(), 4000);
    return () => window.clearInterval(timer);
  }, [active, router]);
  return null;
}

export function PaystackOrderActions({
  orderId,
  status,
  paystackReady,
}: {
  orderId: string;
  status: "pending" | "paid" | "failed";
  paystackReady: boolean;
}) {
  if (status === "paid" || !paystackReady) return null;

  return (
    <div className="mt-6 flex flex-wrap gap-3">
      {status === "pending" ? (
        <form action={refreshPaystackPayment.bind(null, orderId)}>
          <button type="submit" className="btn btn-ghost">
            Check payment
          </button>
        </form>
      ) : null}
      <form action={retryPaystackPayment.bind(null, orderId)}>
        <button type="submit" className="btn btn-navy">
          {status === "failed" ? "Try Paystack again" : "Continue with Paystack"}
        </button>
      </form>
    </div>
  );
}
