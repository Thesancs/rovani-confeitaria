import Image from "next/image";
import { Clock, Instagram, MapPin, MessageCircle } from "lucide-react";
import { getCatalog } from "@/lib/catalog";
import { STORE, storeWhatsapp } from "@/lib/store";
import { CartProvider } from "@/components/cart";
import { Header } from "@/components/header";
import { Menu } from "@/components/menu";
import { CartBar, CartDrawer } from "@/components/cart-drawer";
import { PageTracker } from "@/components/page-tracker";
import { KitList } from "@/components/kit-list";

export const revalidate = 60;

const BOX = [
  { src: "/fotos/brownie-burger.webp", alt: "Brownie Burger recheado com morangos" },
  { src: "/fotos/cones-trufados.webp", alt: "Cones trufados de chocolate, morango e amendoim" },
  { src: "/fotos/kit-festa.webp", alt: "Caixa com seis doces finos" },
  { src: "/fotos/copo-da-felicidade.webp", alt: "Copo da felicidade com brownie, morango e chantilly" },
  { src: "/fotos/brigadeiro-flor.webp", alt: "Docinhos em formato de flor em forminhas rendadas" },
  { src: "/fotos/pao-de-mel.webp", alt: "Pão de mel recheado partido ao meio" },
];

export default async function Home() {
  const { categories, products } = await getCatalog();
  const kits = products.filter((p) => p.category_id === "kits");
  const whats = `https://wa.me/${storeWhatsapp()}?text=${encodeURIComponent("Olá, Rovani! Vim pelo site e queria tirar uma dúvida.")}`;

  return (
    <CartProvider catalog={products}>
      <PageTracker />
      <Header />
      <main id="topo">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1>
                Amor em cada <em>pedacinho.</em>
              </h1>
              <p className="lede">
                Brownies recheados, cones trufados, pão de mel e kits para festa, feitos à mão em Paulínia e sob encomenda. Monte
                seu pedido aqui e a Rovani confirma tudo com você pelo WhatsApp.
              </p>
              <div className="hero-actions">
                <a href="#cardapio" className="btn btn-primary">
                  Ver o cardápio
                </a>
                <a href={whats} className="btn btn-ghost" target="_blank" rel="noopener">
                  <MessageCircle size={18} aria-hidden /> Tirar dúvida
                </a>
              </div>
              <p className="hero-note">
                <Clock size={16} aria-hidden /> Agenda limitada: encomende com antecedência.
              </p>
            </div>
            <div className="box" aria-label="Alguns doces da Rovani">
              <div className="box-inner">
                {BOX.map((b, i) => (
                  <div className="cavity" key={b.src} style={{ "--i": i } as React.CSSProperties}>
                    <Image src={b.src} alt={b.alt} fill sizes="(max-width: 900px) 30vw, 200px" priority={i < 3} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <Menu categories={categories} products={products} />

        <section id="kits" className="kits" aria-labelledby="kits-title">
          <div className="wrap kits-grid">
            <div className="kits-intro">
              <h2 id="kits-title">Para a sua festa, sua empresa ou sua vitrine</h2>
              <p>
                Aniversário, chá de bebê, confraternização, presente para a equipe ou doce para revender. Conta o tamanho do evento e
                o orçamento, e a Rovani monta o kit.
              </p>
            </div>
            <KitList kits={kits} />
          </div>
        </section>

        <section className="steps" aria-labelledby="steps-title">
          <div className="wrap">
            <h2 id="steps-title">Como pedir</h2>
            <ol className="steps-list">
              <li>
                <strong>Monte o pedido</strong>
                <span>Escolha os doces e a quantidade aqui no site.</span>
              </li>
              <li>
                <strong>Envie pelo WhatsApp</strong>
                <span>O pedido chega pronto na conversa, com o número de referência.</span>
              </li>
              <li>
                <strong>Retire ou receba</strong>
                <span>A Rovani confirma data, valor e forma de pagamento com você.</span>
              </li>
            </ol>
          </div>
        </section>

        <section id="sobre" className="about" aria-labelledby="sobre-title">
          <div className="wrap about-grid">
            <div className="about-photo">
              <Image src="/fotos/roberta.webp" alt="Roberta, confeiteira da Rovani, mostrando um doce" fill sizes="(max-width: 800px) 90vw, 420px" />
            </div>
            <div className="about-copy">
              <h2 id="sobre-title">Quem faz</h2>
              <p>
                A Rovani é a confeitaria da Roberta. Começou como um sonho anotado no papel e hoje sai da cozinha dela em Paulínia,
                um pedido de cada vez.
              </p>
              <p>
                Cada doce é preparado no capricho, com ingredientes de qualidade e muito recheio. É por isso que a agenda tem limite:
                o que sai daqui é feito à mão.
              </p>
              <a href={STORE.instagram} className="link-inline" target="_blank" rel="noopener">
                <Instagram size={18} aria-hidden /> Acompanhe as novidades no {STORE.instagramHandle}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <p className="footer-brand">Rovani Confeitaria</p>
            <p className="footer-tag">{STORE.tagline}</p>
          </div>
          <ul className="footer-links">
            <li>
              <a href={whats} target="_blank" rel="noopener">
                <MessageCircle size={16} aria-hidden /> {STORE.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={STORE.instagram} target="_blank" rel="noopener">
                <Instagram size={16} aria-hidden /> {STORE.instagramHandle}
              </a>
            </li>
            <li>
              <span>
                <MapPin size={16} aria-hidden /> {STORE.city}
              </span>
            </li>
          </ul>
        </div>
      </footer>

      <CartBar />
      <CartDrawer />
    </CartProvider>
  );
}
