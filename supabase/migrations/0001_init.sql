-- Rovani Confeitaria: catálogo, pedidos e eventos de conversão.
-- Todo acesso é feito pelo servidor com a service role; o navegador não lê as tabelas.

create extension if not exists pgcrypto;

create table if not exists categories (
  id text primary key,
  name text not null,
  sort integer not null default 0
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  category_id text not null references categories(id),
  price_cents integer check (price_cents is null or price_cents >= 0),
  unit_label text not null default 'unidade',
  image_url text,
  image_path text,
  badge text,
  active boolean not null default true,
  featured boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_active_sort_idx on products (active, category_id, sort);

create sequence if not exists order_ref_seq start 1001;

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default ('RV-' || nextval('order_ref_seq')::text),
  customer_name text not null,
  customer_phone text not null,
  fulfillment text not null check (fulfillment in ('retirada', 'entrega')),
  neighborhood text,
  wanted_date date,
  notes text,
  items jsonb not null,
  total_cents integer not null default 0,
  has_unpriced boolean not null default false,
  status text not null default 'novo'
    check (status in ('novo', 'confirmado', 'entregue', 'cancelado')),
  session_id text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer text,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_idx on orders (created_at desc);

create table if not exists events (
  id bigserial primary key,
  type text not null check (type in ('page_view', 'product_view', 'add_to_cart', 'checkout_open', 'order_created')),
  session_id text not null,
  product_id uuid references products(id) on delete set null,
  order_id uuid references orders(id) on delete set null,
  path text,
  referrer text,
  source text not null default 'direto',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  occurred_at timestamptz not null default now()
);

create index if not exists events_occurred_idx on events (occurred_at desc);
create index if not exists events_type_occurred_idx on events (type, occurred_at desc);

-- RLS ligado e sem políticas públicas: só a service role (servidor) acessa.
alter table categories enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table events enable row level security;

-- Bucket público de fotos dos produtos (upload só pelo servidor).
insert into storage.buckets (id, name, public)
values ('produtos', 'produtos', true)
on conflict (id) do nothing;

-- Categorias e produtos iniciais (do Instagram @_rovani.doces).
-- Preços ficam vazios: a Rovani preenche no painel. Produto sem preço aparece como "sob consulta".
insert into categories (id, name, sort) values
  ('brownies', 'Brownies', 1),
  ('trufados', 'Trufados e cones', 2),
  ('docinhos', 'Docinhos', 3),
  ('kits', 'Kits e festas', 4)
on conflict (id) do nothing;

insert into products (slug, name, description, category_id, unit_label, image_url, badge, featured, sort) values
  ('brownie-burger', 'Brownie Burger', 'Dois brownies macios recheados com Nutella, brigadeiro branco, morangos frescos e brigadeiro gourmet.', 'brownies', 'unidade', '/fotos/brownie-burger.webp', 'O mais pedido', true, 1),
  ('brownie-morango', 'Brownie com morango', 'Brownie com camada generosa de chocolate cremoso e morangos fresquinhos.', 'brownies', 'unidade', '/fotos/brownie-morango-espeto.webp', null, false, 2),
  ('bites-brownie-berry', 'Bites de Brownie & Berry Supreme', 'Mordidas de brownie com morango, muito recheio e cobertura de chocolate.', 'brownies', 'unidade', '/fotos/brownie-burger-morango.webp', 'Novidade', false, 3),
  ('cone-trufado', 'Cone trufado', 'Casquinha crocante com muito recheio. Sabores: chocolate, morango, chocolate com amendoim e Laka & Oreo.', 'trufados', 'unidade', '/fotos/cones-trufados.webp', null, true, 1),
  ('pao-de-mel', 'Pão de mel', 'Casquinha de chocolate por fora e recheio que derrete por dentro.', 'trufados', 'unidade', '/fotos/pao-de-mel.webp', null, false, 2),
  ('palha-italiana-cravejada', 'Palha italiana cravejada', 'Brigadeiro cremoso com calda triturada e biscoitinho crocante.', 'docinhos', 'unidade', '/fotos/palha-italiana.webp', 'Novidade', false, 1),
  ('copo-da-felicidade', 'Copo da felicidade', 'Camadas de brownie, morango, creme e chantilly no copo.', 'docinhos', 'unidade', '/fotos/copo-da-felicidade.webp', null, true, 2),
  ('docinhos-flor', 'Docinhos de flor', 'Docinhos modelados em flor, em forminhas rendadas. Ideais para mesa de festa e lembrancinha.', 'docinhos', 'cento', '/fotos/brigadeiro-flor.webp', null, false, 3),
  ('kit-festa', 'Kit festa', 'Brigadeiros gourmet, pirulitos de chocolate, cupcakes e copinhos recheados, montados para o seu evento e orçamento.', 'kits', 'kit', '/fotos/kit-festa.webp', 'Monte o seu', true, 1),
  ('kit-empresarial', 'Kit empresarial', 'Caixas personalizadas para presentear equipes e clientes, com doces artesanais e cartão da sua empresa.', 'kits', 'kit', '/fotos/kit-festa.webp', null, false, 2),
  ('kit-revenda', 'Kit revenda', 'Doces em quantidade com preço de revenda para você vender no seu ponto.', 'kits', 'kit', '/fotos/brownie-morango-espeto.webp', null, false, 3)
on conflict (slug) do nothing;
