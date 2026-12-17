"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { track } from "@/lib/track";

export type CartLine = { product: Product; quantity: number };

type Cart = {
  lines: CartLine[];
  count: number;
  totalCents: number;
  hasUnpriced: boolean;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (p: Product, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
};

const Ctx = createContext<Cart | null>(null);
const KEY = "rv_cart_v1";

export function CartProvider({ children, catalog }: { children: React.ReactNode; catalog: Product[] }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpenState] = useState(false);

  // Restaura o carrinho salvo, descartando itens que saíram do cardápio.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { id: string; q: number }[];
      const byId = new Map(catalog.map((p) => [p.id, p]));
      setLines(saved.flatMap((s) => (byId.has(s.id) ? [{ product: byId.get(s.id)!, quantity: s.q }] : [])));
    } catch {}
  }, [catalog]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines.map((l) => ({ id: l.product.id, q: l.quantity }))));
    } catch {}
  }, [lines]);

  const add = useCallback((p: Product, qty = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.product.id === p.id);
      if (found) return prev.map((l) => (l.product.id === p.id ? { ...l, quantity: Math.min(500, l.quantity + qty) } : l));
      return [...prev, { product: p, quantity: qty }];
    });
    track("add_to_cart", p.id);
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.product.id !== id) : prev.map((l) => (l.product.id === id ? { ...l, quantity: Math.min(500, qty) } : l))));
  }, []);

  const setOpen = useCallback((v: boolean) => {
    setOpenState(v);
    if (v) track("checkout_open");
  }, []);

  const value = useMemo<Cart>(() => {
    const count = lines.reduce((t, l) => t + l.quantity, 0);
    const totalCents = lines.reduce((t, l) => t + (l.product.price_cents ?? 0) * l.quantity, 0);
    const hasUnpriced = lines.some((l) => l.product.price_cents == null);
    return { lines, count, totalCents, hasUnpriced, open, setOpen, add, setQty, clear: () => setLines([]) };
  }, [lines, open, setOpen, add, setQty]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart fora do CartProvider");
  return c;
}
