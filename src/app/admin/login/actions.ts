"use server";

import { redirect } from "next/navigation";
import { isAdmin, signIn, signOut } from "@/lib/auth";
import type { ActionState } from "@/lib/types";

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!process.env.ADMIN_PASSWORD) {
    return { ok: false, error: "Set ADMIN_PASSWORD in .env.local, then restart the server." };
  }
  const ok = await signIn(String(formData.get("password") ?? ""));
  if (!ok) return { ok: false, error: "That password doesn't match." };
  redirect("/admin");
}

export async function logout() {
  if (!(await isAdmin())) redirect("/admin/login");
  await signOut();
  redirect("/admin/login");
}
