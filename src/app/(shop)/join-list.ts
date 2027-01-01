"use server";

import { addSubscriber } from "@/lib/subscribers";
import type { ActionState } from "@/lib/types";

export async function joinList(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  await addSubscriber(email);
  return { ok: true };
}
