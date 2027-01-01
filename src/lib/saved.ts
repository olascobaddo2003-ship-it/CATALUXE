"use client";

import { useSyncExternalStore } from "react";
import { stockOf } from "@/lib/format";
import type { Plate, Product } from "@/lib/types";

const KEY = "issue-saved";
const EMPTY: SavedPiece[] = [];

export type SavedPiece = {
  id: string;
  slug: string;
  name: string;
  color: string;
  price: number;
  enquire?: boolean;
  image?: string;
  plate: Plate;
  soldOut: boolean;
};

const listeners = new Set<() => void>();
let pieces = EMPTY;
let hydrated = false;

function hydrate() {
  if (hydrated) return;
  hydrated = true;
  try {
    const saved = localStorage.getItem(KEY);
    pieces = saved ? (JSON.parse(saved) as SavedPiece[]) : EMPTY;
  } catch {
    pieces = EMPTY;
  }
}

function emit(next: SavedPiece[]) {
  pieces = next;
  localStorage.setItem(KEY, JSON.stringify(pieces));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  hydrate();
  return pieces;
}

function getServerSnapshot() {
  return EMPTY;
}

export function pieceFrom(product: Product): SavedPiece {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    color: product.color,
    price: product.price,
    enquire: product.enquire,
    image: product.images[0],
    plate: product.plate,
    soldOut: !product.enquire && stockOf(product.sizes) === 0,
  };
}

export function useSaved() {
  const saved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    pieces: saved,
    count: saved.length,
    has: (id: string) => saved.some((item) => item.id === id),
    toggle: (piece: SavedPiece) => {
      const current = getSnapshot();
      emit(
        current.some((item) => item.id === piece.id)
          ? current.filter((item) => item.id !== piece.id)
          : [piece, ...current],
      );
    },
  };
}
