import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { db } from "@/lib/supabase/admin";
import { dateBR, dateTimeBR, formatPhone, money } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { STATUS_LABEL } from "../status";
import { StatusSelect } from "./status-select";

const FILTERS = ["todos", "novo", "confirmado", "entregue", "cancelado"] as const;

export default async function Pedidos({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const filter = (FILTERS as readonly string[]).includes(s ?? "") ? (s as (typeof FILTERS)[number]) : "todos";
  let q = db().from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (filter !== "todos") q = q.eq("status", filter);
  const { data, error } = await q;
  const orders = (data ?? []) as Order[];

  return (
    <>
      <div className="a-head">
        <div>
          <h1>Pedidos</h1>
          <p className="muted">Todo pedido enviado pelo site entra aqui como “Novo”. Atualize o status conforme confirmar no WhatsApp.</p>
        </div>
        <div className="a-seg" role="group" aria-label="Filtrar por status">
          {FILTERS.map((f) => (
            <Link key={f} href={f === "todos" ? "/admin/pedidos" : `/admin/pedidos?s=${f}`} aria-current={f === filter ? "true" : undefined}>
              {f === "todos" ? "Todos" : STATUS_LABEL[f as OrderStatus]}
            </Link>
          ))}
        </div>
      </div>

      {error && <p className="a-alert">Não foi possível carregar os pedidos.</p>}
      {orders.length === 0 ? (
        <p className="a-empty a-panel">Nenhum pedido {filter !== "todos" ? `com status “${STATUS_LABEL[filter as OrderStatus]}”` : "ainda"}.</p>
      ) : (
        <ul className="a-orders">
          {orders.map((o) => (
            <li key={o.id} className="a-panel a-order">
              <div className="a-order-top">
                <div>
                  <p className="mono">{o.ref}</p>
                  <h2>{o.customer_name}</h2>
                  <p className="muted">{dateTimeBR(o.created_at)}{o.utm_source ? ` · via ${o.utm_source}` : ""}</p>
                </div>
                <StatusSelect id={o.id} status={o.status} />
              </div>
              <ul className="a-items">
                {o.items.map((it) => (
                  <li key={it.product_id}>
                    <span>
                      {it.quantity}× {it.name}
                    </span>
                    <span className="num">{it.price_cents != null ? money(it.price_cents * it.quantity) : "sob consulta"}</span>
                  </li>
                ))}
              </ul>
              <div className="a-order-foot">
                <div className="a-meta">
                  <span>{o.fulfillment === "entrega" ? `Entrega · ${o.neighborhood}` : "Retirada"}</span>
                  {o.wanted_date && <span>Para {dateBR(o.wanted_date)}</span>}
                  {o.notes && <span>“{o.notes}”</span>}
                </div>
                <div className="a-order-right">
                  <strong className="num">{o.total_cents ? money(o.total_cents) : "A confirmar"}</strong>
                  <a className="a-btn-whats" href={`https://wa.me/55${o.customer_phone}`} target="_blank" rel="noopener">
                    <MessageCircle size={16} aria-hidden /> {formatPhone(o.customer_phone)}
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
