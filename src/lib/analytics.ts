import "server-only";
import { db } from "./supabase/admin";
import type { Order, OrderItem } from "./types";

type Ev = { type: string; session_id: string; product_id: string | null; source: string; occurred_at: string };

const STAGES = [
  { type: "page_view", label: "Visitaram o site" },
  { type: "product_view", label: "Viram um produto" },
  { type: "add_to_cart", label: "Colocaram no pedido" },
  { type: "checkout_open", label: "Abriram o pedido" },
  { type: "order_created", label: "Enviaram no WhatsApp" },
] as const;

function dayKey(iso: string) {
  return new Date(iso).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
}

async function fetchAll<T>(build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>, cap = 50000) {
  const out: T[] = [];
  const page = 1000;
  for (let from = 0; from < cap; from += page) {
    const { data, error } = await build(from, from + page - 1);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < page) break;
  }
  return out;
}

export async function getConversion(days: number) {
  const since = new Date(Date.now() - days * 24 * 3600 * 1000).toISOString();
  const client = db();

  const [events, orders, products] = await Promise.all([
    fetchAll<Ev>((a, b) =>
      client.from("events").select("type, session_id, product_id, source, occurred_at").gte("occurred_at", since).order("occurred_at").range(a, b),
    ),
    fetchAll<Order>((a, b) => client.from("orders").select("*").gte("created_at", since).order("created_at", { ascending: false }).range(a, b)),
    client.from("products").select("id, name, image_url").then((r) => r.data ?? []),
  ]);

  // Funil por sessão única: cada etapa conta sessões distintas.
  const sessionsBy = new Map<string, Set<string>>();
  for (const s of STAGES) sessionsBy.set(s.type, new Set());
  for (const e of events) sessionsBy.get(e.type)?.add(e.session_id);
  const visits = sessionsBy.get("page_view")!.size;
  const funnel = STAGES.map((s, i) => {
    const n = sessionsBy.get(s.type)!.size;
    const prev = i === 0 ? n : sessionsBy.get(STAGES[i - 1].type)!.size;
    return { ...s, sessions: n, ofVisits: visits ? n / visits : 0, fromPrev: prev ? n / prev : 0 };
  });
  const converted = sessionsBy.get("order_created")!.size;

  // Por dia.
  const daily = new Map<string, { visits: Set<string>; orders: number }>();
  for (let i = days - 1; i >= 0; i--) daily.set(dayKey(new Date(Date.now() - i * 864e5).toISOString()), { visits: new Set(), orders: 0 });
  for (const e of events) {
    const d = daily.get(dayKey(e.occurred_at));
    if (!d) continue;
    if (e.type === "page_view") d.visits.add(e.session_id);
  }
  for (const o of orders) {
    const d = daily.get(dayKey(o.created_at));
    if (d) d.orders++;
  }

  // Por origem: a origem da sessão é a do primeiro evento dela.
  const sessionSource = new Map<string, string>();
  for (const e of events) if (!sessionSource.has(e.session_id)) sessionSource.set(e.session_id, e.source);
  const bySource = new Map<string, { sessions: Set<string>; orders: Set<string> }>();
  for (const [sid, src] of sessionSource) {
    if (!bySource.has(src)) bySource.set(src, { sessions: new Set(), orders: new Set() });
    bySource.get(src)!.sessions.add(sid);
  }
  for (const sid of sessionsBy.get("order_created")!) {
    const src = sessionSource.get(sid) ?? "direto";
    if (!bySource.has(src)) bySource.set(src, { sessions: new Set(), orders: new Set() });
    bySource.get(src)!.orders.add(sid);
  }

  // Por produto.
  const prodStats = new Map<string, { views: number; adds: number; qty: number }>();
  const ps = (id: string) => {
    if (!prodStats.has(id)) prodStats.set(id, { views: 0, adds: 0, qty: 0 });
    return prodStats.get(id)!;
  };
  for (const e of events) {
    if (!e.product_id) continue;
    if (e.type === "product_view") ps(e.product_id).views++;
    if (e.type === "add_to_cart") ps(e.product_id).adds++;
  }
  const valid = orders.filter((o) => o.status !== "cancelado");
  for (const o of valid) for (const it of o.items as OrderItem[]) ps(it.product_id).qty += it.quantity;
  const names = new Map(products.map((p) => [p.id as string, p as { id: string; name: string; image_url: string | null }]));

  return {
    days,
    visits,
    converted,
    rate: visits ? converted / visits : 0,
    funnel,
    orders: {
      count: valid.length,
      revenueCents: valid.reduce((t, o) => t + o.total_cents, 0),
      withUnpriced: valid.filter((o) => o.has_unpriced).length,
      recent: orders.slice(0, 6),
    },
    daily: [...daily.entries()].map(([day, v]) => ({ day, visits: v.visits.size, orders: v.orders })),
    sources: [...bySource.entries()]
      .map(([source, v]) => ({ source, sessions: v.sessions.size, orders: v.orders.size, rate: v.sessions.size ? v.orders.size / v.sessions.size : 0 }))
      .sort((a, b) => b.sessions - a.sessions),
    products: [...prodStats.entries()]
      .filter(([id]) => names.has(id))
      .map(([id, s]) => ({ id, name: names.get(id)!.name, image_url: names.get(id)!.image_url, ...s, addRate: s.views ? s.adds / s.views : 0 }))
      .sort((a, b) => b.qty - a.qty || b.adds - a.adds)
      .slice(0, 8),
  };
}

export type Conversion = Awaited<ReturnType<typeof getConversion>>;
