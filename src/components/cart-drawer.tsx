"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCart } from "./cart";
import { formatPhone, money } from "@/lib/format";
import { attribution, sessionId } from "@/lib/track";

function tomorrowISO() {
  const d = new Date(Date.now() + 24 * 3600 * 1000);
  return d.toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
}

export function CartDrawer() {
  const { lines, open, setOpen, setQty, totalCents, hasUnpriced, count, clear } = useCart();
  const [phone, setPhone] = useState("");
  const [fulfillment, setFulfillment] = useState<"retirada" | "entrega">("retirada");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    setSending(true);
    try {
      const res = await fetch("/api/pedidos", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customer_name: f.get("nome"),
          customer_phone: phone,
          fulfillment,
          neighborhood: f.get("bairro") || null,
          wanted_date: f.get("data") || null,
          notes: f.get("obs") || null,
          items: lines.map((l) => ({ product_id: l.product.id, quantity: l.quantity })),
          session_id: sessionId(),
          ...attribution(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Não deu certo. Tente de novo.");
      clear();
      setOpen(false);
      window.location.href = data.whatsapp_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não deu certo. Tente de novo.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={`drawer${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
      <button type="button" className="drawer-scrim" aria-label="Fechar pedido" onClick={() => setOpen(false)} tabIndex={-1} />
      <div className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title" ref={panel} tabIndex={-1}>
        <div className="drawer-head">
          <h2 id="drawer-title">Seu pedido</h2>
          <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Fechar">
            <X size={20} aria-hidden />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingBag size={28} strokeWidth={1.5} aria-hidden />
            <p>Nada por aqui ainda.</p>
            <a href="#cardapio" className="btn btn-primary" onClick={() => setOpen(false)}>
              Escolher doces
            </a>
          </div>
        ) : (
          <form className="drawer-body" onSubmit={submit}>
            <ul className="lines">
              {lines.map((l) => (
                <li key={l.product.id} className="line">
                  <div className="line-photo">
                    {l.product.image_url && <Image src={l.product.image_url} alt="" fill sizes="56px" />}
                  </div>
                  <div className="line-info">
                    <strong>{l.product.name}</strong>
                    <span>{l.product.price_cents != null ? money(l.product.price_cents * l.quantity) : "Sob consulta"}</span>
                  </div>
                  <div className="stepper stepper-sm">
                    <button type="button" onClick={() => setQty(l.product.id, l.quantity - 1)} aria-label={l.quantity === 1 ? `Remover ${l.product.name}` : "Diminuir"}>
                      <Minus size={14} aria-hidden />
                    </button>
                    <output>{l.quantity}</output>
                    <button type="button" onClick={() => setQty(l.product.id, l.quantity + 1)} aria-label="Aumentar">
                      <Plus size={14} aria-hidden />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="total-row">
              <span>Total</span>
              <strong>{totalCents > 0 ? money(totalCents) : "A confirmar"}</strong>
            </div>
            {hasUnpriced && <p className="hint">Itens sob consulta: a Rovani confirma o valor no WhatsApp.</p>}

            <fieldset className="fields">
              <legend>Para quem é</legend>
              <label className="field">
                <span>Seu nome</span>
                <input name="nome" required minLength={2} maxLength={80} autoComplete="name" />
              </label>
              <label className="field">
                <span>WhatsApp</span>
                <input
                  name="fone"
                  required
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="(19) 99999-9999"
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                />
              </label>
              <div className="field">
                <span id="entrega-label">Como prefere receber</span>
                <div className="segmented" role="radiogroup" aria-labelledby="entrega-label">
                  {(["retirada", "entrega"] as const).map((v) => (
                    <button key={v} type="button" role="radio" aria-checked={fulfillment === v} onClick={() => setFulfillment(v)}>
                      {v === "retirada" ? "Retirar" : "Entrega"}
                    </button>
                  ))}
                </div>
              </div>
              {fulfillment === "entrega" && (
                <label className="field">
                  <span>Bairro</span>
                  <input name="bairro" required maxLength={80} autoComplete="address-level3" />
                </label>
              )}
              <label className="field">
                <span>Para quando</span>
                <input name="data" type="date" min={tomorrowISO()} />
              </label>
              <label className="field">
                <span>Observações (opcional)</span>
                <textarea name="obs" rows={2} maxLength={500} placeholder="Sabor do cone, tema da festa, horário…" />
              </label>
            </fieldset>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <div className="drawer-foot">
              <button type="submit" className="btn btn-whats" disabled={sending}>
                {sending ? "Enviando…" : `Enviar pedido pelo WhatsApp`}
              </button>
              <p className="hint center">
                {count} {count === 1 ? "item" : "itens"} · a confirmação e o pagamento são feitos pelo WhatsApp
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function CartBar() {
  const { count, totalCents, setOpen, open } = useCart();
  if (count === 0 || open) return null;
  return (
    <button type="button" className="cart-bar" onClick={() => setOpen(true)}>
      <span className="cart-bar-count">{count}</span>
      <span>Ver pedido</span>
      <strong>{totalCents > 0 ? money(totalCents) : "Finalizar"}</strong>
    </button>
  );
}
