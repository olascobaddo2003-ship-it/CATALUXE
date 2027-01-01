import { createHmac, timingSafeEqual } from "crypto";

const PAYSTACK_API = "https://api.paystack.co";

export type PaystackInitializeResult = {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
};

export type PaystackVerifiedTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  paidAt: string | null;
  metadata: unknown;
};

type PaystackApiResponse<T> = {
  status: boolean;
  message: string;
  data?: T;
};

export function paystackSecret() {
  return process.env.PAYSTACK_SECRET_KEY?.trim() ?? "";
}

export function paystackReady() {
  return paystackSecret().length > 0;
}

export function nairaToKobo(naira: number) {
  return Math.round(naira * 100);
}

export function siteUrl() {
  const runtime = process.env.SITE_URL?.trim();
  if (runtime) return runtime.replace(/\/$/, "");
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (production) return `https://${production.replace(/\/$/, "")}`;
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
  return "http://127.0.0.1:4310";
}

export function newPaystackReference(orderNumber: string) {
  const stamp = Date.now().toString(36);
  const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  return `${orderNumber}-${stamp}-${rand}`.replace(/[^a-zA-Z0-9.=-]/g, "");
}

export function verifyPaystackSignature(rawBody: string, signature: string | null) {
  const secret = paystackSecret();
  if (!secret || !signature || !/^[0-9a-f]{128}$/i.test(signature)) return false;
  const hash = createHmac("sha512", secret).update(rawBody).digest();
  const received = Buffer.from(signature, "hex");
  if (hash.length !== received.length) return false;
  return timingSafeEqual(hash, received);
}

async function paystackFetch<T>(path: string, init?: RequestInit) {
  const secret = paystackSecret();
  if (!secret) {
    throw new Error("Paystack is not configured.");
  }

  const response = await fetch(`${PAYSTACK_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as PaystackApiResponse<T> | null;
  if (!response.ok || !payload?.status || !payload.data) {
    throw new Error(payload?.message || "Paystack could not complete that request.");
  }
  return payload.data;
}

export async function initializePaystackTransaction(input: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
}): Promise<PaystackInitializeResult> {
  const data = await paystackFetch<{
    authorization_url: string;
    access_code: string;
    reference: string;
  }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: input.email,
      amount: String(input.amountKobo),
      currency: "NGN",
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: input.metadata,
    }),
  });

  return {
    authorizationUrl: data.authorization_url,
    accessCode: data.access_code,
    reference: data.reference,
  };
}

export async function verifyPaystackTransaction(reference: string): Promise<PaystackVerifiedTransaction> {
  const data = await paystackFetch<{
    status: string;
    reference: string;
    amount: number;
    currency: string;
    paid_at?: string | null;
    paidAt?: string | null;
    metadata?: unknown;
  }>(`/transaction/verify/${encodeURIComponent(reference)}`);

  return {
    status: data.status,
    reference: data.reference,
    amount: data.amount,
    currency: data.currency,
    paidAt: data.paid_at ?? data.paidAt ?? null,
    metadata: data.metadata ?? null,
  };
}

export function metadataOrderId(metadata: unknown) {
  let value = metadata;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value) as unknown;
    } catch {
      return "";
    }
  }
  if (!value || typeof value !== "object") return "";
  const orderId = (value as { order_id?: unknown }).order_id;
  return typeof orderId === "string" ? orderId : "";
}
