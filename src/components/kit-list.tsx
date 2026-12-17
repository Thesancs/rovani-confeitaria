"use client";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { useCart } from "./cart";

export function KitList({ kits }: { kits: Product[] }) {
  const { add, setOpen } = useCart();
  return (
    <ul className="kit-list">
      {kits.map((k) => (
        <li key={k.id}>
          <div>
            <h3>{k.name}</h3>
            <p>{k.description}</p>
          </div>
          <button
            type="button"
            className="kit-btn"
            onClick={() => {
              add(k, 1);
              setOpen(true);
            }}
          >
            Pedir orçamento <ArrowRight size={16} aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
