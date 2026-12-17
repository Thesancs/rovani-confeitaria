import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/supabase/admin";
import { getAllCategories } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { ProductForm } from "../product-form";

export default async function Editar({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ salvo?: string }> }) {
  const { id } = await params;
  const { salvo } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ data }, categories] = await Promise.all([db().from("products").select("*").eq("id", id).maybeSingle(), getAllCategories()]);
  if (!data) notFound();
  const product = data as Product;
  return (
    <>
      <div className="a-head">
        <div>
          <Link href="/admin/produtos" className="a-link">← Produtos</Link>
          <h1>{product.name}</h1>
        </div>
      </div>
      <section className="a-panel">
        <ProductForm product={product} categories={categories} saved={salvo === "1"} key={product.id} />
      </section>
    </>
  );
}
