import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "issue_admin";

function password() {
  return process.env.ADMIN_PASSWORD ?? "";
}

function sign() {
  return createHmac("sha256", password()).update("issue-admin-v1").digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

export async function isAdmin() {
  if (!password()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  return safeEqual(value, sign());
}

export async function signIn(attempt: string) {
  const expected = password();
  if (!expected || !safeEqual(attempt, expected)) return false;
  (await cookies()).set(COOKIE, sign(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}
