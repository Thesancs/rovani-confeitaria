"use client";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { useCart } from "./cart";

export function Header() {
  const { count, setOpen } = useCart();
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a href="#topo" className="brand" aria-label="Rovani Confeitaria, início">
          <Image src="/logo-rovani.png" alt="" width={48} height={48} priority className="brand-logo" />
          <span className="brand-text">
            <strong>Rovani</strong>
            <span>Confeitaria artesanal</span>
          </span>
        </a>
        <nav className="header-nav" aria-label="Seções">
          <a href="#cardapio">Cardápio</a>
          <a href="#kits">Kits</a>
          <a href="#sobre">Sobre</a>
        </nav>
        <button type="button" className="bag-btn" onClick={() => setOpen(true)} aria-label={`Abrir pedido, ${count} ${count === 1 ? "item" : "itens"}`}>
          <ShoppingBag size={20} strokeWidth={1.75} aria-hidden />
          <span className="bag-label">Pedido</span>
          {count > 0 && <span className="bag-count">{count}</span>}
        </button>
      </div>
    </header>
  );
}
