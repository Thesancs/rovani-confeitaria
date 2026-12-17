// Vitrine da Rovani: carrinho, plaquinhas, comanda ao vivo e métricas. Sem framework.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Formatação manual: evita carregar dados de locale do Intl no celular.
const money = (c) => {
  if (c == null) return "sob consulta";
  const [i, d] = (c / 100).toFixed(2).split(".");
  return `R$ ${i.replace(/\B(?=(\d{3})+(?!\d))/g, ".")},${d}`;
};
// Paulínia fica em UTC-3 o ano todo (sem horário de verão desde 2019).
const brt = (ms = Date.now()) => new Date(ms - 3 * 3600e3);
const store = (fn, fb) => {
  try {
    return fn();
  } catch {
    return fb;
  }
};
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

const catalog = new Map(JSON.parse($("#catalogo").textContent).map((p) => [p.id, p]));

/* ---------- sessão e origem (para o painel de conversão) ---------- */
const sid = store(() => {
  let id = sessionStorage.getItem("rv_sid");
  if (!id) sessionStorage.setItem("rv_sid", (id = crypto.randomUUID()));
  return id;
}, "anon-" + Math.random().toString(36).slice(2, 12));

const attr = store(() => {
  const saved = sessionStorage.getItem("rv_attr");
  if (saved) return JSON.parse(saved);
  const q = new URLSearchParams(location.search);
  const a = {
    referrer: document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : null,
    utm_source: q.get("utm_source"),
    utm_medium: q.get("utm_medium"),
    utm_campaign: q.get("utm_campaign"),
  };
  sessionStorage.setItem("rv_attr", JSON.stringify(a));
  return a;
}, {});

const isUuid = (v) => /^[0-9a-f-]{36}$/i.test(v || "");
function track(type, productId) {
  const body = JSON.stringify({ type, session_id: sid, product_id: isUuid(productId) ? productId : null, path: location.pathname, ...attr });
  if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "text/plain" }));
  else fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
}

/* ---------- cumprimento pela hora de Paulínia ---------- */
{
  const h = brt().getUTCHours();
  const g = $("#greet");
  if (g) g.textContent = h < 5 ? "Insônia doce? 🌙" : h < 12 ? "Bom dia! ☀️" : h < 18 ? "Boa tarde!" : "Bateu a vontade da noite? 🌙";
}

/* ---------- reflexo passando pelo logo dourado ---------- */
{
  const r = $(".palco-reflexo i");
  if (r && !reduced && r.animate) {
    const passa = () =>
      r.animate([{ transform: "translateX(-120%)" }, { transform: "translateX(420%)" }], {
        duration: 1600,
        easing: "cubic-bezier(.45,0,.2,1)",
        fill: "both",
      });
    setTimeout(() => {
      passa();
      setInterval(passa, 7000);
    }, 1400);
  }
}

/* ---------- carrinho ---------- */
const KEY = "rv_cart_v1";
let cart = new Map(
  store(() => JSON.parse(localStorage.getItem(KEY) || "[]"), [])
    .filter((l) => catalog.has(l.id))
    .map((l) => [l.id, Math.min(500, l.q)]),
);
const save = () => store(() => localStorage.setItem(KEY, JSON.stringify([...cart].map(([id, q]) => ({ id, q })))));

function setQty(id, q) {
  if (q <= 0) cart.delete(id);
  else cart.set(id, Math.min(500, q));
  save();
  render();
}

function add(id, from) {
  setQty(id, (cart.get(id) || 0) + 1);
  track("add_to_cart", id);
  fly(from);
}

/* ---------- o quadro-chave: a foto voa até a comanda ---------- */
function fly(from) {
  const img = from?.closest(".doce")?.querySelector("img");
  const box = $(".comanda-box");
  if (!img || reduced) return bump();
  const a = img.getBoundingClientRect();
  const b = box.getBoundingClientRect();
  const g = document.createElement("div");
  g.className = "ghost";
  g.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
  g.style.left = `${a.left + a.width / 2 - 32}px`;
  g.style.top = `${a.top + a.height / 2 - 32}px`;
  document.body.append(g);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  g.animate(
    [
      { transform: "translate(0,0) scale(1.6) rotate(0deg)", borderRadius: "18px" },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 80}px) scale(1) rotate(-12deg)`, borderRadius: "40%", offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.3) rotate(-24deg)`, borderRadius: "50%" },
    ],
    { duration: 620, easing: "cubic-bezier(.55,0,.25,1)" },
  ).finished.then(
    () => {
      g.remove();
      bump();
    },
    () => g.remove(),
  );
}

function bump() {
  if (reduced) return;
  $(".comanda-box").animate([{ transform: "rotate(-4deg)" }, { transform: "scale(1.2) rotate(-10deg)" }, { transform: "rotate(-4deg)" }], {
    duration: 380,
    easing: "cubic-bezier(.16,1,.3,1)",
  });
}

/* ---------- comanda ---------- */
const form = $("#form");
let rec = "retirada";
let open = false;

function dateBR(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function message() {
  const items = [...cart].map(([id, q]) => ({ ...catalog.get(id), q }));
  const total = items.reduce((t, i) => t + (i.price ?? 0) * i.q, 0);
  const unpriced = items.some((i) => i.price == null);
  const f = new FormData(form);
  const name = String(f.get("nome") || "").trim();
  const bairro = String(f.get("bairro") || "").trim();
  const data = String(f.get("data") || "");
  const obs = String(f.get("obs") || "").trim();
  const lines = [
    "Oi, Rovani! Quero fazer um pedido 💗",
    "",
    ...items.map((i) => `• ${i.q}x ${i.name} — ${i.price != null ? money(i.price * i.q) : "sob consulta"}`),
    "",
    total > 0 ? `Total: ${money(total)}${unpriced ? " + itens sob consulta" : ""}` : "Valores: a confirmar",
    name ? `Nome: ${name}` : "",
    rec === "entrega" ? `Entrega${bairro ? ` no bairro ${bairro}` : ""}` : "Vou retirar",
    data ? `Para o dia ${dateBR(data)}` : "",
    obs ? `Obs.: ${obs}` : "",
  ];
  return lines.filter((l, i, a) => l !== "" || (i > 0 && a[i - 1] !== "")).join("\n").trim();
}

function render() {
  const count = [...cart.values()].reduce((t, q) => t + q, 0);
  const total = [...cart].reduce((t, [id, q]) => t + (catalog.get(id).price ?? 0) * q, 0);

  // plaquinhas
  for (const t of $$(".tag")) {
    const q = cart.get(t.dataset.tag) || 0;
    t.classList.toggle("is-in", q > 0);
    $(".tag-add", t).hidden = q > 0;
    $(".tag-qty", t).hidden = q === 0;
    $("[data-qty]", t).textContent = q;
    $("[data-dec]", t).setAttribute("aria-label", q === 1 ? `Tirar ${catalog.get(t.dataset.tag).name} da caixa` : `Um ${catalog.get(t.dataset.tag).name} a menos`);
  }

  // barra
  const countEl = $("#count");
  if (countEl.textContent !== String(count)) {
    countEl.textContent = count;
    if (!reduced) countEl.animate([{ transform: "translateY(-60%) scale(.6)" }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(.16,1,.3,1)" });
  }
  $("#sum").innerHTML =
    count === 0
      ? "Toca em “Quero” na plaquinha"
      : `${count} ${count === 1 ? "doce" : "doces"} na caixa<strong>${total > 0 ? money(total) : "valor a confirmar"}</strong>`;
  $("#go").disabled = count === 0;
  $("#bar").classList.toggle("has-items", count > 0);
  const step = count === 0 ? 0 : open ? 2 : 1;
  $$("#bar .steps li").forEach((li, i) => {
    li.toggleAttribute("aria-current", i === step);
    if (i === step) li.setAttribute("aria-current", "step");
    const arrow = $(".step-arrow", li);
    if (i === step && !arrow) li.prepend($("#tpl-step").content.firstElementChild.cloneNode(true));
    if (i !== step && arrow) arrow.remove();
  });

  // linhas da comanda
  const ul = $("#lines");
  const tpl = $("#tpl-line");
  ul.replaceChildren(
    ...[...cart].map(([id, q]) => {
      const p = catalog.get(id);
      const li = tpl.content.firstElementChild.cloneNode(true);
      $(".c-name", li).textContent = p.name;
      $(".c-price", li).textContent = p.price != null ? money(p.price * q) : "a consultar";
      $(".c-qty", li).setAttribute("aria-label", `Quantidade de ${p.name}`);
      $("output", li).textContent = q;
      $("[data-dec]", li).dataset.dec = id;
      $("[data-dec]", li).setAttribute("aria-label", q === 1 ? `Tirar ${p.name}` : "Um a menos");
      $("[data-add]", li).dataset.add = id;
      $("[data-add]", li).dataset.quiet = "1";
      return li;
    }),
  );
  $("#hint").hidden = ![...cart.keys()].some((id) => catalog.get(id).price == null);
  $("#bubble").textContent = message();
  if (open && count === 0) setOpen(false);
}

/* ---------- folha da comanda ---------- */
const sheet = $("#sheet");
function setOpen(v) {
  open = v;
  sheet.classList.toggle("is-open", v);
  sheet.inert = !v;
  document.body.style.overflow = v ? "hidden" : "";
  if (v) {
    track("checkout_open");
    $(".sheet-panel").focus();
  } else $("#go").focus({ preventScroll: true });
  render();
}

/* ---------- eventos (delegação) ---------- */
document.addEventListener("click", (e) => {
  const t = e.target.closest("button, [data-close]");
  if (!t) return;
  if (t.dataset.add) return t.dataset.quiet ? setQty(t.dataset.add, (cart.get(t.dataset.add) || 0) + 1) : add(t.dataset.add, t);
  if (t.dataset.dec) return setQty(t.dataset.dec, (cart.get(t.dataset.dec) || 0) - 1);
  if (t.id === "go") return setOpen(true);
  if (t.hasAttribute("data-close")) return setOpen(false);
  if (t.dataset.rec) {
    rec = t.dataset.rec;
    $$("[data-rec]").forEach((b) => b.setAttribute("aria-checked", String(b === t)));
    $("#bairro-f").hidden = rec !== "entrega";
    $("[name=bairro]").required = rec === "entrega";
    $("#bubble").textContent = message();
  }
});
document.addEventListener("keydown", (e) => e.key === "Escape" && open && setOpen(false));

const fone = $("[name=fone]");
fone.addEventListener("input", () => {
  const d = fone.value.replace(/\D/g, "").slice(0, 11);
  fone.value =
    d.length <= 2 ? d : d.length <= 6 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d.length <= 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
});
form.addEventListener("input", () => ($("#bubble").textContent = message()));
$("[name=data]").min = brt(Date.now() + 864e5).toISOString().slice(0, 10);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("#err");
  err.hidden = true;
  const f = new FormData(form);
  const fail = (msg, field) => {
    err.textContent = msg;
    err.hidden = false;
    if (field) $(`[name=${field}]`).focus();
  };
  if (String(f.get("nome") || "").trim().length < 2) return fail("Falta o seu nome 😉", "nome");
  if (String(f.get("fone")).replace(/\D/g, "").length < 10) return fail("Coloca o WhatsApp com DDD, tipo (19) 99999-9999.", "fone");
  if (rec === "entrega" && !String(f.get("bairro") || "").trim()) return fail("Qual o bairro da entrega?", "bairro");

  const btn = $("#send");
  btn.disabled = true;
  $("span", btn).textContent = "Abrindo o WhatsApp…";
  try {
    const res = await fetch("/api/pedidos", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        customer_name: f.get("nome"),
        customer_phone: f.get("fone"),
        fulfillment: rec,
        neighborhood: f.get("bairro") || null,
        wanted_date: f.get("data") || null,
        notes: f.get("obs") || null,
        items: [...cart].map(([product_id, quantity]) => ({ product_id, quantity })),
        session_id: sid,
        ...attr,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Não deu certo. Tenta de novo?");
    cart = new Map();
    save();
    location.href = data.whatsapp_url;
  } catch (x) {
    fail(x.message);
  } finally {
    btn.disabled = false;
    $("span", btn).textContent = "Mandar no WhatsApp";
  }
});

/* ---------- métricas de visita e de produto visto (depois que a página assenta) ---------- */
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
idle(() => {
  track("page_view");
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        track("product_view", e.target.dataset.tag);
        io.unobserve(e.target);
      }),
    { threshold: 0.6 },
  );
  $$(".tag").forEach((t) => io.observe(t));
});

// O HTML já chega no estado "caixa vazia"; só redesenha se havia pedido salvo.
if (cart.size) render();
else $("#bubble").textContent = message();
