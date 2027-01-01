import { settlePaystackReference } from "@/lib/orders";
import { paystackReady, verifyPaystackSignature } from "@/lib/paystack";

export async function POST(request: Request) {
  if (!paystackReady()) {
    return new Response("Paystack is not configured.", { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");
  if (!verifyPaystackSignature(rawBody, signature)) {
    return new Response("Invalid signature.", { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(rawBody) as { event?: string; data?: { reference?: string } };
  } catch {
    return new Response("Invalid payload.", { status: 400 });
  }

  if (event.event === "charge.success" && event.data?.reference) {
    await settlePaystackReference(event.data.reference);
  }

  return new Response("OK", { status: 200 });
}
