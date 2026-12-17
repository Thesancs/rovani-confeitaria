import "server-only";
import type { Category, Product } from "@/lib/types";
import { money } from "@/lib/format";
import { STORE, storeWhatsapp } from "@/lib/store";
// CSS e JS da vitrine, minificados por scripts/build-vitrine.mjs, entram inline no HTML.
import css from "./vitrine.min.txt";
import clientJs from "./client.min.txt";

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const svg = (body: string, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICON = {
  plus: (s?: number) => svg('<path d="M12 5v14M5 12h14"/>', s),
  minus: (s?: number) => svg('<path d="M5 12h14"/>', s),
  arrow: (s?: number) => svg('<path d="M5 12h14M13 6l6 6-6 6"/>', s),
  close: (s?: number) => svg('<path d="M6 6l12 12M18 6L6 18"/>', s),
  pin: (s?: number) => svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>', s),
  insta: (s?: number) => svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/>', s),
  zap: (s = 20) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1c-.2.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>`,
};

/** Usa o otimizador de imagens do Next (cacheado na Vercel), também para fotos do Supabase. */
function img(src: string, w: number, q = 70) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${q}`;
}

function photo(p: Product, eager: boolean) {
  if (!p.image_url) return "";
  const srcset = [256, 384, 640].map((w) => `${img(p.image_url!, w)} ${w}w`).join(", ");
  return `<img src="${img(p.image_url, 384)}" srcset="${srcset}" sizes="(max-width: 700px) 46vw, 260px" alt="${esc(p.name)}" width="384" height="384" ${
    eager ? 'fetchpriority="high"' : 'loading="lazy"'
  } decoding="async">`;
}

function tag(p: Product) {
  const price =
    p.price_cents != null
      ? `${esc(money(p.price_cents))}<small> /${esc(p.unit_label)}</small>`
      : `<span class="tag-ask">sob consulta</span>`;
  return `<div class="tag" data-tag="${esc(p.id)}">
  <span class="tag-stick" aria-hidden="true"></span>
  <div class="tag-card">
    <h3 class="tag-name">${esc(p.name)}</h3>
    <p class="tag-price">${price}</p>
    <button type="button" class="tag-add" data-add="${esc(p.id)}" aria-label="Quero ${esc(p.name)}">${ICON.plus(18)} Quero</button>
    <div class="tag-qty" role="group" aria-label="Quantidade de ${esc(p.name)}" hidden>
      <button type="button" data-dec="${esc(p.id)}" aria-label="Um ${esc(p.name)} a menos">${ICON.minus(16)}</button>
      <output aria-live="polite"><span data-qty>0</span><small>na caixa</small></output>
      <button type="button" data-add="${esc(p.id)}" aria-label="Mais um ${esc(p.name)}">${ICON.plus(16)}</button>
    </div>
  </div>
</div>`;
}

function doce(p: Product, i: number, eager: boolean) {
  return `<li class="doce" id="${esc(p.slug)}" style="--i:${i}">
  <div class="doce-photo">${photo(p, eager)}${p.badge ? `<span class="doce-badge">${esc(p.badge)}</span>` : ""}</div>
  <span class="ledge" aria-hidden="true"></span>
  ${tag(p)}
</li>`;
}

const STEP = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

export function renderVitrine({ categories, products }: { categories: Category[]; products: Product[] }) {
  const shelves = categories.map((c) => ({ ...c, items: products.filter((p) => p.category_id === c.id) })).filter((c) => c.items.length);
  const whats = `https://wa.me/${storeWhatsapp()}?text=${encodeURIComponent("Oi, Rovani! Vim pelo site e queria tirar uma dúvida 💗")}`;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  let n = 0;

  const catalog = products.map((p) => ({ id: p.id, name: p.name, price: p.price_cents }));

  const shelvesHtml = shelves
    .map((s, si) => {
      const kits = s.id === "kits";
      return `<section id="prateleira-${esc(s.id)}" class="shelf${kits ? " shelf-kits" : ""}" aria-labelledby="t-${esc(s.id)}">
  <h2 id="t-${esc(s.id)}" class="shelf-title">${kits ? 'Festa ou empresa? <span class="h2-script">a Rovani monta</span>' : esc(s.name)}</h2>
  <ul class="shelf-row">${s.items.map((p) => doce(p, n++, false)).join("")}</ul>
</section>`;
    })
    .join("");

  const destaques = shelves
    .map(
      (s) => `<a href="#prateleira-${esc(s.id)}"><span class="destaque-ring">${
        s.items[0].image_url ? `<img src="${img(s.items[0].image_url, 128, 60)}" alt="" width="56" height="56" decoding="async">` : ""
      }</span><span class="destaque-label">${esc(s.name)}</span></a>`,
    )
    .join("");

  const title = "Rovani Confeitaria · Cardápio e encomendas em Paulínia";
  const desc =
    "Brownie Burger, cone trufado, pão de mel, palha italiana cravejada e kits pra festa e empresa. Escolhe na vitrine e manda o pedido pronto no WhatsApp da Rovani.";

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#fcdde4">
${site ? `<link rel="canonical" href="${esc(site)}/">` : ""}
<meta property="og:title" content="Rovani Confeitaria">
<meta property="og:description" content="Amor em cada pedacinho. Escolhe na vitrine e manda no Zap.">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
${site ? `<meta property="og:image" content="${esc(site)}/fotos/brownie-burger.webp">` : ""}
<link rel="icon" href="/logo-rovani.png">
<link rel="apple-touch-icon" href="/logo-rovani.png">
<link rel="preload" as="image" href="${img("/fotos/roberta-recorte.webp", 384, 70)}" fetchpriority="high">
<style>${css}</style>
</head>
<body>
<nav class="barra" aria-label="Rovani Confeitaria">
  <a class="barra-icone" href="${esc(STORE.instagram)}" rel="noopener" target="_blank" aria-label="Instagram ${esc(STORE.instagramHandle)}">${ICON.insta(20)}</a>
  <a class="barra-logo" href="#topo" aria-label="Rovani Confeitaria, voltar ao início"><img src="/logo-rovani.svg" alt="" width="1114" height="548"></a>
  <a class="barra-icone" href="${esc(whats)}" rel="noopener" target="_blank" aria-label="Falar com a Rovani no WhatsApp">${ICON.zap(20)}</a>
</nav>
<header class="top" id="topo">
  <div class="top-in">
    <h1 class="sr-only">Rovani Confeitaria: cardápio de doces sob encomenda em Paulínia</h1>
    <div class="palco">
      <span class="palco-luz" aria-hidden="true"></span>
      <img class="palco-logo" src="/logo-ouro.svg" alt="Rovani Confeitaria" width="1114" height="548" decoding="async">
      <span class="palco-reflexo" aria-hidden="true"><i></i></span>
      ${[1, 2, 3].map((i) => `<svg class="faisca f${i}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z"/></svg>`).join("")}
      <img class="palco-roberta" src="${img("/fotos/roberta-recorte.webp", 384, 70)}" srcset="${img("/fotos/roberta-recorte.webp", 384, 70)} 384w" sizes="(max-width: 760px) 300px, 400px" alt="Roberta, a confeiteira da Rovani, mostrando um doce" width="369" height="504" fetchpriority="high" decoding="async">
    </div>
  </div>
  <nav class="destaques" aria-label="Prateleiras">${destaques}</nav>
</header>

<main class="vitrine">
${shelvesHtml}
  <section class="quem" aria-labelledby="quem-t">
    <div class="quem-photo"><img src="${img("/fotos/roberta.webp", 384, 65)}" alt="Roberta mostrando um doce da Rovani" width="384" height="480" loading="lazy" decoding="async"></div>
    <div class="quem-text">
      <h2 id="quem-t">Quem faz <span class="h2-script">tudo isso</span></h2>
      <p>É a Roberta, na cozinha dela em Paulínia. Cada doce sai feito à mão, com muito recheio e aquele capricho, por isso a agenda é limitada: encomenda com antecedência!</p>
      <p class="quem-links">
        <a href="${esc(STORE.instagram)}" rel="noopener" target="_blank">${ICON.insta(18)} ${esc(STORE.instagramHandle)}</a>
        <a href="${esc(whats)}" rel="noopener" target="_blank">${ICON.zap(18)} ${esc(STORE.whatsappDisplay)}</a>
        <span>${ICON.pin(18)} ${esc(STORE.city)}</span>
      </p>
    </div>
  </section>
</main>

<div class="estampa" aria-hidden="true"></div>
<footer class="rodape">
  <p class="rodape-script">Amor em cada pedacinho</p>
  <p>Rovani Confeitaria · Paulínia, SP</p>
</footer>

<div class="comanda-bar" id="bar">
  <ol class="steps" aria-label="Como pedir">
    <li aria-current="step"><span class="step-arrow">${STEP}</span>Escolhe os doces</li>
    <li>Confere a comanda</li>
    <li>Manda no Zap</li>
  </ol>
  <div class="comanda-row">
    <span class="comanda-box" aria-hidden="true"><b id="count">0</b></span>
    <p class="comanda-sum" id="sum" aria-live="polite">Toca em “Quero” na plaquinha</p>
    <button type="button" class="comanda-go" id="go" disabled aria-haspopup="dialog">Conferir ${ICON.arrow(18)}</button>
  </div>
</div>

<div class="sheet" id="sheet" inert>
  <button type="button" class="sheet-scrim" tabindex="-1" aria-label="Fechar comanda" data-close></button>
  <div class="sheet-panel" role="dialog" aria-modal="true" aria-labelledby="comanda-title" tabindex="-1">
    <header class="sheet-head">
      <h2 id="comanda-title">Sua comanda</h2>
      <button type="button" class="sheet-close" aria-label="Fechar" data-close>${ICON.close(22)}</button>
    </header>
    <form class="sheet-body" id="form" novalidate>
      <ul class="c-lines" id="lines"></ul>
      <div class="c-fields">
        <label class="c-field"><span>Seu nome</span><input name="nome" required minlength="2" maxlength="80" autocomplete="name"></label>
        <label class="c-field"><span>Seu WhatsApp</span><input name="fone" required inputmode="tel" autocomplete="tel-national" placeholder="(19) 99999-9999"></label>
        <div class="c-field c-wide"><span id="rec">Retira ou entrega?</span>
          <div class="c-seg" role="radiogroup" aria-labelledby="rec">
            <button type="button" role="radio" aria-checked="true" data-rec="retirada">Eu retiro</button>
            <button type="button" role="radio" aria-checked="false" data-rec="entrega">Quero entrega</button>
          </div>
        </div>
        <label class="c-field" id="bairro-f" hidden><span>Bairro</span><input name="bairro" maxlength="80" autocomplete="address-level3"></label>
        <label class="c-field"><span>Pra quando?</span><input name="data" type="date"></label>
        <label class="c-field c-wide"><span>Algum detalhe? (opcional)</span><input name="obs" maxlength="500" placeholder="Sabor do cone, tema da festa…"></label>
      </div>
      <figure class="bubble-wrap"><figcaption>Vai chegar assim pra Rovani:</figcaption><pre class="bubble" id="bubble"></pre></figure>
      <p class="c-hint" id="hint" hidden>Os itens sob consulta a Rovani confirma na conversa.</p>
      <p class="c-error" id="err" role="alert" hidden></p>
      <div class="sheet-foot"><button type="submit" class="send" id="send">${ICON.zap(22)} <span>Mandar no WhatsApp</span></button></div>
    </form>
  </div>
</div>

<script type="application/json" id="catalogo">${JSON.stringify(catalog).replace(/</g, "\\u003c")}</script>
<template id="tpl-line"><li><span class="c-name"></span><span class="c-price"></span><span class="c-qty" role="group"><button type="button" data-dec aria-label="Um a menos">${ICON.minus(
    14,
  )}</button><output></output><button type="button" data-add aria-label="Mais um">${ICON.plus(14)}</button></span></li></template>
<template id="tpl-step"><span class="step-arrow">${STEP}</span></template>
<script type="module">${clientJs}</script>
</body>
</html>`;
}
