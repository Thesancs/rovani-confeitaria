import { getCatalog } from "@/lib/catalog";
import { renderVitrine } from "@/vitrine/render";

// Página pública sem React no navegador: HTML do servidor + script pequeno da vitrine.
// Regenera a cada 60 s (ISR), então produto salvo no painel aparece em até 1 minuto.
export const revalidate = 60;

export async function GET() {
  const html = renderVitrine(await getCatalog());
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
  });
}
