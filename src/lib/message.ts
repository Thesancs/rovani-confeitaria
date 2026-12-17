import { dateBR, money } from "./format";

export type MessageInput = {
  ref?: string;
  items: { name: string; quantity: number; price_cents: number | null }[];
  name?: string;
  fulfillment: "retirada" | "entrega";
  neighborhood?: string | null;
  wantedDate?: string | null;
  notes?: string | null;
};

/** O texto exato que chega no WhatsApp da Rovani. Usado no servidor e na comanda ao vivo. */
export function buildMessage(m: MessageInput) {
  const total = m.items.reduce((t, i) => t + (i.price_cents ?? 0) * i.quantity, 0);
  const unpriced = m.items.some((i) => i.price_cents == null);
  const lines = [
    `Oi, Rovani! Quero fazer um pedido${m.ref ? ` (${m.ref})` : ""} 💗`,
    "",
    ...m.items.map((i) => `• ${i.quantity}x ${i.name}${i.price_cents != null ? ` — ${money(i.price_cents * i.quantity)}` : " — sob consulta"}`),
    "",
    total > 0 ? `Total: ${money(total)}${unpriced ? " + itens sob consulta" : ""}` : "Valores: a confirmar",
    m.name ? `Nome: ${m.name}` : "",
    m.fulfillment === "entrega" ? `Entrega${m.neighborhood ? ` no bairro ${m.neighborhood}` : ""}` : "Vou retirar",
    m.wantedDate ? `Para o dia ${dateBR(m.wantedDate)}` : "",
    m.notes ? `Obs.: ${m.notes}` : "",
  ];
  return lines
    .filter((l, idx, arr) => l !== "" || (idx > 0 && arr[idx - 1] !== ""))
    .join("\n")
    .trim();
}
