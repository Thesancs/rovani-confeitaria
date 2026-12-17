import { NextResponse } from "next/server";
import { z } from "zod";
import { db, hasSupabase } from "@/lib/supabase/admin";
import { classifySource } from "@/lib/attribution";

const schema = z.object({
  type: z.enum(["page_view", "product_view", "add_to_cart", "checkout_open"]),
  session_id: z.string().min(8).max(64),
  product_id: z.string().uuid().optional().nullable(),
  path: z.string().max(300).optional().nullable(),
  referrer: z.string().max(500).optional().nullable(),
  utm_source: z.string().max(80).optional().nullable(),
  utm_medium: z.string().max(80).optional().nullable(),
  utm_campaign: z.string().max(120).optional().nullable(),
});

export async function POST(req: Request) {
  if (!hasSupabase()) return new NextResponse(null, { status: 204 });
  let body: unknown;
  try {
    body = JSON.parse(await req.text());
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Evento inválido" }, { status: 400 });
  const e = parsed.data;
  const ua = req.headers.get("user-agent") ?? "";
  if (/bot|crawler|spider|preview|vercel-screenshot/i.test(ua)) return new NextResponse(null, { status: 204 });

  const { error } = await db().from("events").insert({
    type: e.type,
    session_id: e.session_id,
    product_id: e.product_id ?? null,
    path: e.path ?? null,
    referrer: e.referrer ?? null,
    utm_source: e.utm_source ?? null,
    utm_medium: e.utm_medium ?? null,
    utm_campaign: e.utm_campaign ?? null,
    source: classifySource(e, ua),
  });
  if (error) console.error("track", error.message);
  return new NextResponse(null, { status: 204 });
}
