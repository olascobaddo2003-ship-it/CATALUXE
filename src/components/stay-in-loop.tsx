"use client";

import { useActionState, type ReactNode } from "react";
import { brand, whatsappHref } from "@/lib/brand";
import { joinList } from "@/app/(shop)/join-list";

export function StayInLoop() {
  const [state, action, pending] = useActionState(joinList, null);

  return (
    <section className="bg-navy text-white">
      <div className="flex flex-col gap-5 px-6 py-8 lg:flex-row lg:items-center lg:gap-8 lg:px-10">
        <div className="shrink-0 lg:w-64">
          <h2 className="text-[15px] font-bold tracking-[0.12em] uppercase">Stay in the loop</h2>
          <p className="mt-1 text-sm text-white/75">New clothes, as they arrive at the house.</p>
        </div>
        {state?.ok ? (
          <p className="text-sm">You&apos;re on the list. We&apos;ll write when new clothes land.</p>
        ) : (
          <form action={action} className="flex w-full max-w-xl flex-1">
            <label className="sr-only" htmlFor="loop-email">
              Email address
            </label>
            <input
              id="loop-email"
              name="email"
              type="email"
              required
              placeholder="Enter your email address"
              className="h-12 min-w-0 flex-1 bg-white px-4 text-sm text-ink outline-none"
            />
            <button
              type="submit"
              disabled={pending}
              className="h-12 shrink-0 bg-orange px-5 text-[12px] font-bold tracking-[0.12em] text-white uppercase disabled:opacity-70"
            >
              {pending ? "Sending" : "Subscribe"}
            </button>
          </form>
        )}
        <div className="flex gap-2 lg:ml-auto">
          <Circle href={brand.tiktok} label="TikTok">
            <TikTokMark />
          </Circle>
          <Circle href={whatsappHref(`Hello ${brand.name}`)} label="WhatsApp">
            <ChatMark />
          </Circle>
        </div>
      </div>
      {state && !state.ok ? <p className="px-6 pb-4 text-sm text-orange lg:px-10">{state.error}</p> : null}
    </section>
  );
}

function Circle({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/40"
    >
      {children}
    </a>
  );
}

function TikTokMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="currentColor">
      <path d="M14 4c.4 2.4 1.8 4 4.2 4.2v2.4c-1.4 0-2.7-.4-3.8-1.2v5.8a5.6 5.6 0 1 1-5.6-5.6c.3 0 .6 0 .9.1v2.5a3.1 3.1 0 1 0 2.2 3V4H14z" />
    </svg>
  );
}

function ChatMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="currentColor">
      <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3z" />
    </svg>
  );
}
