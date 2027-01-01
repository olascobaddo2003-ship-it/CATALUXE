"use client";

import { useSyncExternalStore } from "react";
import { brand, whatsappHref } from "@/lib/brand";

const KEY = "issue-wa-note";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function dismissed() {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function notDismissed() {
  return false;
}

function hideNote() {
  sessionStorage.setItem(KEY, "1");
  listeners.forEach((listener) => listener());
}

export function WhatsAppWidget() {
  const closed = useSyncExternalStore(subscribe, dismissed, notDismissed);
  const href = whatsappHref(`Hello ${brand.name}, I need help with an order.`);

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3">
      {closed ? null : (
        <div className="hidden max-w-[250px] items-start gap-2 border border-line bg-card px-4 py-3 text-[14px] leading-5 text-ink shadow-[0_10px_30px_rgb(22_27_51_/_0.12)] sm:flex">
          <a href={href} target="_blank" rel="noreferrer">
            Need help with your order? I am here for you.
          </a>
          <button type="button" aria-label="Close message" onClick={hideNote} className="text-lg leading-none text-mute">
            ×
          </button>
        </div>
      )}
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.35)] transition-transform hover:scale-105"
      >
        <WhatsAppMark />
      </a>
    </div>
  );
}

function WhatsAppMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.4a10 10 0 0 0 4.65 1.16h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.76 13.9c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.12.12-1.81-.11-.42-.14-.95-.31-1.64-.61-2.88-1.24-4.76-4.14-4.9-4.33-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.28.64-.41 1.02-.41.12 0 .23 0 .33.01.3.01.45.03.65.5.24.58.82 2 .89 2.15.07.14.12.32.02.51-.09.19-.14.31-.28.48-.14.16-.29.36-.42.49-.14.13-.28.28-.12.54.16.26.7 1.15 1.5 1.86 1.03.92 1.9 1.2 2.17 1.34.26.13.42.11.57-.07.16-.19.66-.77.84-1.03.18-.26.35-.22.58-.13.24.09 1.49.7 1.74.83.26.13.43.19.49.3.07.11.07.64-.17 1.32z" />
    </svg>
  );
}
