import Link from "next/link";
import { getConversion, type Conversion } from "@/lib/analytics";
import { dateTimeBR, money } from "@/lib/format";
import { StatusBadge } from "./status";

const PERIODS = [7, 30, 90];
const pct = (v: number) => `${(v * 100).toLocaleString("pt-BR", { maximumFractionDigits: v < 0.1 ? 1 : 0 })}%`;
const int = (v: number) => v.toLocaleString("pt-BR");

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const days = PERIODS.includes(Number(d)) ? Number(d) : 30;
  const c = await getConversion(days);

  return (
    <>
      <div className="a-head">
        <div>
          <h1>Conversão</h1>
          <p className="muted">Quem visitou o site e quantos viraram pedido no WhatsApp.</p>
        </div>
        <div className="a-seg" role="group" aria-label="Período">
          {PERIODS.map((p) => (
            <Link key={p} href={`/admin?d=${p}`} aria-current={p === days ? "true" : undefined}>
              {p} dias
            </Link>
          ))}
        </div>
      </div>

      <section className="a-kpis" aria-label="Resumo">
        <div className="a-kpi a-kpi-main">
          <span>Taxa de conversão</span>
          <strong>{pct(c.rate)}</strong>
          <small>
            {int(c.converted)} de {int(c.visits)} visitas enviaram pedido
          </small>
        </div>
        <div className="a-kpi">
          <span>Pedidos</span>
          <strong>{int(c.orders.count)}</strong>
          <small>sem contar cancelados</small>
        </div>
        <div className="a-kpi">
          <span>Valor em pedidos</span>
          <strong>{money(c.orders.revenueCents)}</strong>
          <small>{c.orders.withUnpriced ? `+ ${c.orders.withUnpriced} com item sob consulta` : "itens com preço cadastrado"}</small>
        </div>
      </section>

      <div className="a-grid">
        <section className="a-panel" aria-labelledby="funil">
          <h2 id="funil">Funil</h2>
          <Funnel c={c} />
        </section>
        <section className="a-panel" aria-labelledby="dia">
          <h2 id="dia">Visitas e pedidos por dia</h2>
          <Daily c={c} />
        </section>
      </div>

      <div className="a-grid">
        <section className="a-panel" aria-labelledby="origem">
          <h2 id="origem">De onde vêm</h2>
          {c.sources.length === 0 ? (
            <Empty />
          ) : (
            <div className="a-scroll"><table className="a-table">
              <thead>
                <tr>
                  <th>Origem</th>
                  <th className="num">Visitas</th>
                  <th className="num">Pedidos</th>
                  <th className="num">Conversão</th>
                </tr>
              </thead>
              <tbody>
                {c.sources.map((s) => (
                  <tr key={s.source}>
                    <td><span className="cap">{s.source}</span></td>
                    <td className="num">{int(s.sessions)}</td>
                    <td className="num">{int(s.orders)}</td>
                    <td className="num">{pct(s.rate)}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
          <p className="a-note">Dica: no link da bio, use <code>?utm_source=instagram&amp;utm_campaign=bio</code> para separar a bio dos stories.</p>
        </section>

        <section className="a-panel" aria-labelledby="produtos">
          <h2 id="produtos">Produtos</h2>
          {c.products.length === 0 ? (
            <Empty />
          ) : (
            <div className="a-scroll"><table className="a-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th className="num">Viram</th>
                  <th className="num">Adicionaram</th>
                  <th className="num">Vendidos</th>
                </tr>
              </thead>
              <tbody>
                {c.products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <span className="a-prod">
                        {p.image_url && <img src={p.image_url} alt="" width={32} height={32} />}
                        {p.name}
                      </span>
                    </td>
                    <td className="num">{int(p.views)}</td>
                    <td className="num">
                      {int(p.adds)} <span className="muted">({pct(p.addRate)})</span>
                    </td>
                    <td className="num">{int(p.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
        </section>
      </div>

      <section className="a-panel" aria-labelledby="recentes">
        <div className="a-panel-head">
          <h2 id="recentes">Últimos pedidos</h2>
          <Link href="/admin/pedidos" className="a-link">
            Ver todos
          </Link>
        </div>
        {c.orders.recent.length === 0 ? (
          <Empty text="Nenhum pedido no período. Eles aparecem aqui assim que alguém envia pelo site." />
        ) : (
          <div className="a-scroll"><table className="a-table">
            <tbody>
              {c.orders.recent.map((o) => (
                <tr key={o.id}>
                  <td className="mono">{o.ref}</td>
                  <td>{o.customer_name}</td>
                  <td className="muted">{dateTimeBR(o.created_at)}</td>
                  <td className="num">{o.total_cents ? money(o.total_cents) : "A confirmar"}</td>
                  <td>
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </section>
    </>
  );
}

function Empty({ text = "Sem dados no período ainda." }: { text?: string }) {
  return <p className="a-empty">{text}</p>;
}

function Funnel({ c }: { c: Conversion }) {
  return (
    <ol className="a-funnel">
      {c.funnel.map((s, i) => (
        <li key={s.type}>
          <div className="a-funnel-row">
            <span>{s.label}</span>
            <strong>{int(s.sessions)}</strong>
          </div>
          <div className="a-bar" aria-hidden>
            <i style={{ width: `${Math.max(s.ofVisits * 100, s.sessions ? 1.5 : 0)}%` }} />
          </div>
          {i > 0 && <small className="muted">{pct(s.fromPrev)} da etapa anterior</small>}
        </li>
      ))}
    </ol>
  );
}

function Daily({ c }: { c: Conversion }) {
  const max = Math.max(1, ...c.daily.map((d) => d.visits));
  const W = 600;
  const H = 180;
  const bw = W / c.daily.length;
  const label = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  if (!c.daily.some((d) => d.visits || d.orders)) return <Empty />;
  return (
    <figure className="a-chart">
      <svg viewBox={`0 0 ${W} ${H + 22}`} role="img" aria-label="Visitas por dia, com os dias que tiveram pedido marcados">
        {[0.5, 1].map((t) => (
          <line key={t} x1="0" x2={W} y1={H - H * t} y2={H - H * t} className="grid" />
        ))}
        {c.daily.map((d, i) => {
          const h = (d.visits / max) * (H - 8);
          return (
            <g key={d.day}>
              <title>{`${label(d.day)}: ${d.visits} visitas, ${d.orders} pedidos`}</title>
              <rect x={i * bw + bw * 0.15} y={H - h} width={bw * 0.7} height={Math.max(h, d.visits ? 2 : 0)} rx={Math.min(4, bw * 0.2)} className="bar" />
              {d.orders > 0 && <circle cx={i * bw + bw / 2} cy={H - h - 8} r={Math.min(5, bw * 0.3)} className="dot" />}
            </g>
          );
        })}
        {[0, Math.floor(c.daily.length / 2), c.daily.length - 1].map((i) => (
          <text key={i} x={i * bw + bw / 2} y={H + 16} textAnchor="middle" className="tick">
            {label(c.daily[i].day)}
          </text>
        ))}
      </svg>
      <figcaption className="a-legend">
        <span>
          <i className="sw-bar" /> visitas
        </span>
        <span>
          <i className="sw-dot" /> dia com pedido
        </span>
        <span className="muted">pico: {int(max)} visitas</span>
      </figcaption>
    </figure>
  );
}
