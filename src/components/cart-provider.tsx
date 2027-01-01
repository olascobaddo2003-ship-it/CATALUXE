"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Plate } from "@/lib/types";

const KEY = "issue-cart";
const EMPTY: CartLine[] = [];

export type CartLine = {
  productId: string;
  slug: string;
  name: string;
  color: string;
  size: string;
  price: number;
  qty: number;
  max: number;
  image?: string;
  plate: Plate;
};

type CartContextValue = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (line: CartLine) => void;
  setQty: (productId: string, size: string, qty: number) => void;
  remove: (productId: string, size: string) => void;
  clear: () => void;
};

const listeners = new Set<() => void>();
let lines = EMPTY;
let hydrated = false;

function hydrate() {
  if (hydrated) return;
  hydrated = true;
  try {
    const saved = localStorage.getItem(KEY);
    lines = saved ? (JSON.parse(saved) as CartLine[]) : EMPTY;
  } catch {
    lines = EMPTY;
  }
}

function emit(next: CartLine[]) {
  lines = next;
  localStorage.setItem(KEY, JSON.stringify(lines));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  hydrate();
  return lines;
}

function getServerSnapshot() {
  return EMPTY;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const cart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [open, setOpen] = useState(false);

  const value = useMemo<CartContextValue>(() => {
    const count = cart.reduce((sum, line) => sum + line.qty, 0);
    const subtotal = cart.reduce((sum, line) => sum + line.qty * line.price, 0);
    return {
      lines: cart,
      count,
      subtotal,
      open,
      setOpen,
      add: (line) => {
        const current = getSnapshot();
        const index = current.findIndex(
          (item) => item.productId === line.productId && item.size === line.size,
        );
        if (index === -1) {
          emit([...current, line]);
        } else {
          const next = [...current];
          const existing = next[index];
          next[index] = {
            ...existing,
            price: line.price,
            max: line.max,
            qty: Math.min(existing.qty + line.qty, line.max),
          };
          emit(next);
        }
        setOpen(true);
      },
      setQty: (productId, size, qty) => {
        emit(
          getSnapshot().flatMap((line) => {
            if (line.productId !== productId || line.size !== size) return [line];
            if (qty <= 0) return [];
            return [{ ...line, qty: Math.min(qty, line.max) }];
          }),
        );
      },
      remove: (productId, size) => {
        emit(getSnapshot().filter((line) => line.productId !== productId || line.size !== size));
      },
      clear: () => emit(EMPTY),
    };
  }, [cart, open]);

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
