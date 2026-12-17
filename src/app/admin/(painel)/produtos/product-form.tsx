"use client";
import { useActionState, useState } from "react";
import { ImagePlus } from "lucide-react";
import { saveProduct, deleteProduct, type FormState } from "../actions";
import type { Category, Product } from "@/lib/types";

export function ProductForm({ product, categories, saved }: { product?: Product; categories: Category[]; saved?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, saved ? { ok: "Produto criado. Já está no site." } : undefined);
  const [preview, setPreview] = useState<string | null>(product?.image_url ?? null);
  const price = product?.price_cents != null ? (product.price_cents / 100).toFixed(2).replace(".", ",") : "";

  return (
    <form action={action} className="a-pform">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="a-photo">
        <label className="a-photo-drop">
          {preview ? <img src={preview} alt="Foto do produto" /> : <span className="a-photo-empty"><ImagePlus size={28} aria-hidden /> Adicionar foto</span>}
          <input
            type="file"
            name="photo"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setPreview(URL.createObjectURL(f));
            }}
          />
        </label>
        <p className="muted small">Vertical (4:5) fica melhor. JPG, PNG ou WEBP até 5 MB.</p>
      </div>

      <div className="a-fields">
        <label className="field">
          <span>Nome</span>
          <input name="name" defaultValue={product?.name} required maxLength={80} />
        </label>
        <label className="field">
          <span>Descrição</span>
          <textarea name="description" defaultValue={product?.description} rows={3} maxLength={400} />
        </label>
        <label className="field">
          <span>Frase da Rovani (aparece em letra cursiva embaixo do doce)</span>
          <input name="caption" defaultValue={product?.caption ?? ""} maxLength={120} placeholder="Vos apresento essa beldade…" />
        </label>
        <div className="a-row">
          <label className="field">
            <span>Categoria</span>
            <select name="category_id" defaultValue={product?.category_id ?? categories[0]?.id}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Preço (R$)</span>
            <input name="price" defaultValue={price} inputMode="decimal" placeholder="Vazio = sob consulta" />
          </label>
          <label className="field">
            <span>Vendido por</span>
            <input name="unit_label" defaultValue={product?.unit_label ?? "unidade"} required maxLength={20} list="units" />
            <datalist id="units">
              <option value="unidade" />
              <option value="cento" />
              <option value="kit" />
              <option value="caixa" />
              <option value="pote" />
            </datalist>
          </label>
        </div>
        <div className="a-row">
          <label className="field">
            <span>Selo (opcional)</span>
            <input name="badge" defaultValue={product?.badge ?? ""} maxLength={24} placeholder="Novidade, O mais pedido…" />
          </label>
          <label className="field">
            <span>Ordem</span>
            <input name="sort" type="number" min={0} max={999} defaultValue={product?.sort ?? 10} />
          </label>
        </div>
        <div className="a-checks">
          <label>
            <input type="checkbox" name="active" defaultChecked={product?.active ?? true} /> Mostrar no site
          </label>
          <label>
            <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} /> Destaque
          </label>
        </div>

        {state?.error && (
          <p className="form-error" role="alert">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p className="a-ok" role="status">
            {state.ok}
          </p>
        )}

        <div className="a-actions">
          <button className="btn btn-primary a-btn" type="submit" disabled={pending}>
            {pending ? "Salvando…" : "Salvar produto"}
          </button>
          {product && (
            <button
              type="button"
              className="a-danger"
              onClick={async () => {
                if (confirm(`Excluir “${product.name}”? Isso não pode ser desfeito. Para só esconder do site, desmarque “Mostrar no site”.`)) {
                  await deleteProduct(product.id);
                }
              }}
            >
              Excluir
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
