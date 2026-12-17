"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { money } from "@/lib/format";
import { track } from "@/lib/track";
import { useCart } from "./cart";

export function Menu({ categories, products }: { categories: Category[]; products: Product[] }) {
  const used = categories.filter((c) => products.some((p) => p.category_id === c.id));
  const [active, setActive] = useState<string>("todos");
  const shown = active === "todos" ? products : products.filter((p) => p.category_id === active);

  return (
    <section id="cardapio" className="menu" aria-labelledby="cardapio-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="cardapio-title">Cardápio</h2>
          <p>Tudo sob encomenda, feito no dia. Escolha a quantidade, monte o pedido e finalize pelo WhatsApp.</p>
        </div>
        <div className="chips" role="tablist" aria-label="Categorias">
          {[{ id: "todos", name: "Tudo" }, ...used].map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={active === c.id}
              className="chip"
              onClick={() => setActive(c.id)}
              type="button"
            >
              {c.name}
            </button>
          ))}
        </div>
        <ul className="product-grid">
          {shown.map((p, i) => (
            <ProductItem key={p.id} p={p} priority={i < 2} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProductItem({ p, priority }: { p: Product; priority: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const ref = useRef<HTMLLIElement>(null);
  const seen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !seen.current) {
          seen.current = true;
          track("product_view", p.id);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [p.id]);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <li className="product" ref={ref}>
      <div className="product-photo">
        {p.image_url ? (
          <Image src={p.image_url} alt={p.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1100px) 33vw, 300px" priority={priority} />
        ) : (
          <div className="photo-missing" aria-hidden />
        )}
        {p.badge && <span className="badge">{p.badge}</span>}
      </div>
      <div className="product-body">
        <h3>{p.name}</h3>
        <p className="product-desc">{p.description}</p>
        <p className="price">
          {money(p.price_cents)}
          {p.price_cents != null && <span> / {p.unit_label}</span>}
        </p>
        <div className="buy-row">
          <div className="stepper" aria-label={`Quantidade de ${p.name}`}>
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuir" disabled={qty <= 1}>
              <Minus size={16} aria-hidden />
            </button>
            <output aria-live="polite">{qty}</output>
            <button type="button" onClick={() => setQty((q) => Math.min(500, q + 1))} aria-label="Aumentar">
              <Plus size={16} aria-hidden />
            </button>
          </div>
          <button
            type="button"
            className={`add-btn${added ? " is-added" : ""}`}
            onClick={() => {
              add(p, qty);
              setAdded(true);
              setQty(1);
            }}
          >
            {added ? (
              <>
                <Check size={16} aria-hidden /> No pedido
              </>
            ) : (
              "Adicionar"
            )}
          </button>
        </div>
      </div>
    </li>
  );
}
