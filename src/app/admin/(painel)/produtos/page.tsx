import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/supabase/admin";
import { money } from "@/lib/format";
import type { Category, Product } from "@/lib/types";
import { ActiveToggle } from "./active-toggle";

export default async function Produtos() {
  const client = db();
  const [{ data: prods }, { data: cats }] = await Promise.all([
    client.from("products").select("*").order("category_id").order("sort"),
    client.from("categories").select("*").order("sort"),
  ]);
  const products = (prods ?? []) as Product[];
  const categories = (cats ?? []) as Category[];
  const noPrice = products.filter((p) => p.active && p.price_cents == null).length;

  return (
    <>
      <div className="a-head">
        <div>
          <h1>Produtos</h1>
          <p className="muted">O que estiver ativo aparece no cardápio do site em até 1 minuto.</p>
        </div>
        <Link href="/admin/produtos/novo" className="btn btn-primary a-btn">
          <Plus size={18} aria-hidden /> Novo produto
        </Link>
      </div>
      {noPrice > 0 && (
        <p className="a-alert">
          {noPrice} {noPrice === 1 ? "produto ativo está" : "produtos ativos estão"} sem preço e aparecem como “Sob consulta”. Preencha para o total do
          pedido sair certo.
        </p>
      )}
      {categories.map((c) => {
        const list = products.filter((p) => p.category_id === c.id);
        if (!list.length) return null;
        return (
          <section key={c.id} className="a-panel a-cat">
            <h2>{c.name}</h2>
            <ul className="a-plist">
              {list.map((p) => (
                <li key={p.id} className={p.active ? "" : "is-off"}>
                  <Link href={`/admin/produtos/${p.id}`} className="a-pitem">
                    {p.image_url ? <img src={p.image_url} alt="" width={56} height={70} /> : <span className="a-noimg">sem foto</span>}
                    <span>
                      <strong>{p.name}</strong>
                      <small className={p.price_cents == null ? "warn" : "muted"}>
                        {money(p.price_cents)} · {p.unit_label}
                        {p.badge ? ` · ${p.badge}` : ""}
                      </small>
                    </span>
                  </Link>
                  <ActiveToggle id={p.id} active={p.active} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
