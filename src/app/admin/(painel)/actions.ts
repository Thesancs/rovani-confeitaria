"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/supabase/server";
import { parsePriceToCents, slugify } from "@/lib/format";

export type FormState = { error?: string; ok?: string } | undefined;

const STATUS = ["novo", "confirmado", "entregue", "cancelado"] as const;

export async function setOrderStatus(id: string, status: string) {
  await requireAdmin();
  const s = z.enum(STATUS).parse(status);
  const { error } = await db().from("orders").update({ status: s }).eq("id", z.string().uuid().parse(id));
  if (error) throw new Error("Não foi possível atualizar o pedido.");
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
}

const productSchema = z.object({
  name: z.string().trim().min(2, "Dê um nome ao produto").max(80),
  description: z.string().trim().max(400),
  category_id: z.string().min(1, "Escolha a categoria"),
  unit_label: z.string().trim().min(1).max(20),
  badge: z.string().trim().max(24),
  caption: z.string().trim().max(120).optional().default(""),
  sort: z.coerce.number().int().min(0).max(999),
});

const MAX_PHOTO = 5 * 1024 * 1024;

async function uploadPhoto(file: File, slug: string) {
  if (!file.type.startsWith("image/")) throw new Error("A foto precisa ser JPG, PNG ou WEBP.");
  if (file.size > MAX_PHOTO) throw new Error("A foto passa de 5 MB. Exporte em tamanho menor.");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const path = `${slug}-${Date.now()}.${ext}`;
  const { error } = await db().storage.from("produtos").upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
  if (error) throw new Error("Falha ao enviar a foto: " + error.message);
  const { data } = db().storage.from("produtos").getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function saveProduct(_prev: FormState, form: FormData): Promise<FormState> {
  try {
    await requireAdmin();
  } catch {
    return { error: "Sua sessão expirou. Entre de novo." };
  }
  const id = String(form.get("id") || "");
  const parsed = productSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Confira os campos." };
  const v = parsed.data;
  const priceRaw = String(form.get("price") || "");
  const price = parsePriceToCents(priceRaw);
  if (priceRaw.trim() && price == null) return { error: "Preço inválido. Use o formato 12,50." };

  const row: Record<string, unknown> = {
    name: v.name,
    description: v.description,
    category_id: v.category_id,
    unit_label: v.unit_label,
    badge: v.badge || null,
    caption: v.caption || null,
    sort: v.sort,
    price_cents: price,
    active: form.get("active") === "on",
    featured: form.get("featured") === "on",
    updated_at: new Date().toISOString(),
  };

  const client = db();
  let slug = slugify(v.name);
  if (!id) {
    const { data: clash } = await client.from("products").select("id").eq("slug", slug).maybeSingle();
    if (clash) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
    row.slug = slug;
  } else {
    const { data: cur } = await client.from("products").select("slug, image_path").eq("id", id).single();
    slug = cur?.slug ?? slug;
    row.old_image_path = cur?.image_path ?? null;
  }

  const file = form.get("photo");
  let oldPath: string | null = (row.old_image_path as string | null) ?? null;
  delete row.old_image_path;
  try {
    if (file instanceof File && file.size > 0) {
      const up = await uploadPhoto(file, slug);
      row.image_url = up.url;
      row.image_path = up.path;
    } else {
      oldPath = null;
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Falha no envio da foto." };
  }

  const { data, error } = id
    ? await client.from("products").update(row).eq("id", id).select("id").single()
    : await client.from("products").insert(row).select("id").single();
  if (error || !data) return { error: "Não foi possível salvar: " + (error?.message ?? "erro desconhecido") };

  if (oldPath && row.image_path) await client.storage.from("produtos").remove([oldPath]);

  revalidatePath("/");
  revalidatePath("/admin/produtos");
  if (!id) redirect(`/admin/produtos/${data.id}?salvo=1`);
  return { ok: "Produto salvo. Já está no site." };
}

export async function toggleProduct(id: string, active: boolean) {
  await requireAdmin();
  await db().from("products").update({ active, updated_at: new Date().toISOString() }).eq("id", z.string().uuid().parse(id));
  revalidatePath("/");
  revalidatePath("/admin/produtos");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  const client = db();
  const { data } = await client.from("products").select("image_path").eq("id", z.string().uuid().parse(id)).single();
  const { error } = await client.from("products").delete().eq("id", id);
  if (error) throw new Error("Não foi possível excluir.");
  if (data?.image_path) await client.storage.from("produtos").remove([data.image_path]);
  revalidatePath("/");
  revalidatePath("/admin/produtos");
  redirect("/admin/produtos");
}
