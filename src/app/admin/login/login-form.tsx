"use client";

import Image from "next/image";
import { useActionState } from "react";
import { brand } from "@/lib/brand";
import { login } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="w-full max-w-sm">
      <Image src="/brand/logo.png" alt="" width={473} height={492} className="h-16 w-auto" />
      <p className="mt-5 font-display text-5xl leading-none">{brand.name}</p>
      <h1 className="mt-4 text-xs uppercase tracking-[0.22em] text-mute">Studio</h1>
      <label className="mt-10 block text-[11px] uppercase tracking-[0.18em] text-mute">
        Password
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-2 h-12 w-full border border-line bg-transparent px-3 text-sm outline-none focus:border-ink"
        />
      </label>
      {state && !state.ok ? (
        <p role="alert" className="mt-4 text-sm">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-6 flex h-12 w-full items-center justify-center bg-ink text-xs uppercase tracking-[0.2em] text-paper hover:bg-[#322e29] disabled:opacity-60"
      >
        {pending ? "Checking…" : "Enter"}
      </button>
    </form>
  );
}
