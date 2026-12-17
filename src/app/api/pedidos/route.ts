import { NextResponse } from "next/server";
import { z } from "zod";
import { db, hasSupabase } from "@/lib/supabase/admin";
import { getProductsByIds } from "@/lib/catalog";
import { classifySource } from "@/lib/attribution";
import { dateBR, money, onlyDigits } from "@/lib/format";
import { storeWhatsapp } from "@/lib/store";
import type { OrderItem } from "@/lib/types";

const schema = z.object({
  customer_name: z.string().trim().min(2, "Informe seu nome").max(80),
  customer_phone: z
    .string()
    .transform(onlyDigits)
    .refine((v) => v.length >= 10 && v.length <= 11, "WhatsApp com DDD, ex.: (19) 99999-9999"),
  fulfillment: z.enum(["retirada", "entrega"]),
  neighborhood: z.string().trim().max(80).optional().nullable(),
  wanted_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable()
    .or(z.literal("")),
  notes: z.string().trim().max(500).optional().nullable(),
  items: z
    .array(z.object({ product_id: z.string().min(1), quantity: z.number().int().min(1).max(500) }))
    .min(1, "Seu pedido está vazio")
    .max(40),
  session_id: z.string().min(8).max(64),
  referrer: z.string().max(500).optional().nullable(),
  utm_source: z.string().max(80).optional().nullable(),
  utm_medium: z.string().max(80).optional().nullable(),
  utm_campaign: z.string().max(120).optional().nullable(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json({ error: first?.message ?? "Confira os dados do pedido." }, { status: 400 });
  }
  const o = parsed.data;
  if (o.fulfillment === "entrega" && !o.neighborhood) {
    return NextResponse.json({ error: "Informe o bairro para entrega." }, { status: 400 });
  }

  // Preço e nome vêm sempre do banco, nunca do navegador.
  const products = await getProductsByIds(o.items.map((i) => i.product_id));
  const byId = new Map(products.map((p) => [p.id, p]));
  const items: OrderItem[] = [];
  for (const i of o.items) {
    const p = byId.get(i.product_id);
    if (!p) return NextResponse.json({ error: "Um item do carrinho saiu do cardápio. Atualize a página." }, { status: 409 });
    items.push({ product_id: p.id, name: p.name, quantity: i.quantity, unit_label: p.unit_label, price_cents: p.price_cents });
  }
  const total = items.reduce((t, i) => t + (i.price_cents ?? 0) * i.quantity, 0);
  const hasUnpriced = items.some((i) => i.price_cents == null);

  let ref = "";
  if (hasSupabase()) {
    const ua = req.headers.get("user-agent") ?? "";
    const { data, error } = await db()
      .from("orders")
      .insert({
        customer_name: o.customer_name,
        customer_phone: o.customer_phone,
        fulfillment: o.fulfillment,
        neighborhood: o.fulfillment === "entrega" ? o.neighborhood : null,
        wanted_date: o.wanted_date || null,
        notes: o.notes || null,
        items,
        total_cents: total,
        has_unpriced: hasUnpriced,
        session_id: o.session_id,
        referrer: o.referrer ?? null,
        utm_source: o.utm_source ?? null,
        utm_medium: o.utm_medium ?? null,
        utm_campaign: o.utm_campaign ?? null,
      })
      .select("id, ref")
      .single();
    if (error || !data) {
      console.error("order", error?.message);
      return NextResponse.json({ error: "Não conseguimos registrar o pedido. Tente de novo ou chame no WhatsApp." }, { status: 500 });
    }
    ref = data.ref;
    await db().from("events").insert({
      type: "order_created",
      session_id: o.session_id,
      order_id: data.id,
      path: "/",
      referrer: o.referrer ?? null,
      utm_source: o.utm_source ?? null,
      utm_medium: o.utm_medium ?? null,
      utm_campaign: o.utm_campaign ?? null,
      source: classifySource(o, ua),
    });
  }

  const lines = [
    `Olá, Rovani! Quero fazer um pedido${ref ? ` (${ref})` : ""}:`,
    "",
    ...items.map((i) => `• ${i.quantity}x ${i.name}${i.price_cents != null ? ` — ${money(i.price_cents * i.quantity)}` : " — sob consulta"}`),
    "",
    total > 0 ? `Total: ${money(total)}${hasUnpriced ? " + itens sob consulta" : ""}` : "Valores: a confirmar",
    `Nome: ${o.customer_name}`,
    o.fulfillment === "entrega" ? `Entrega no bairro ${o.neighborhood}` : "Vou retirar",
    o.wanted_date ? `Para o dia ${dateBR(o.wanted_date)}` : "",
    o.notes ? `Obs.: ${o.notes}` : "",
  ].filter((l, idx, arr) => l !== "" || (idx > 0 && arr[idx - 1] !== ""));

  const url = `https://wa.me/${storeWhatsapp()}?text=${encodeURIComponent(lines.join("\n").trim())}`;
  return NextResponse.json({ ref, whatsapp_url: url });
}
