import Link from "next/link";
import { getAllCategories } from "@/lib/catalog";
import { ProductForm } from "../product-form";

export default async function Novo() {
  const categories = await getAllCategories();
  return (
    <>
      <div className="a-head">
        <div>
          <Link href="/admin/produtos" className="a-link">← Produtos</Link>
          <h1>Novo produto</h1>
        </div>
      </div>
      <section className="a-panel">
        <ProductForm categories={categories} />
      </section>
    </>
  );
}
