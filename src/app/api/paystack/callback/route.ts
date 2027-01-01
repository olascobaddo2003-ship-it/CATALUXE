import { NextResponse } from "next/server";
import { settlePaystackReference } from "@/lib/orders";
import { siteUrl } from "@/lib/paystack";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference") || url.searchParams.get("trxref") || "";
  const origin = siteUrl();

  if (!reference) {
    return NextResponse.redirect(new URL("/checkout", origin));
  }

  const settled = await settlePaystackReference(reference);
  if (!settled.orderId) {
    return NextResponse.redirect(new URL("/checkout", origin));
  }

  return NextResponse.redirect(new URL(`/order/${settled.orderId}`, origin));
}
