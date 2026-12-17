# Rovani Confeitaria

Site e painel da Rovani Confeitaria (@_rovani.doces), Paulínia/SP.

- **Site:** cardápio com fotos, carrinho e pedido enviado pelo WhatsApp (o pedido também fica salvo no painel).
- **Painel `/admin`:** conversão (visitas → produto → carrinho → pedido enviado), origem das visitas, desempenho por produto, pedidos com status e cadastro de produtos com foto.

Stack: Next.js 15 (App Router) · Supabase (Postgres, Auth, Storage) · Vercel.

A página pública (`/`) não usa React no navegador: `src/app/route.ts` gera o HTML com `src/vitrine/` (CSS e um script pequeno, minificados por `scripts/build-vitrine.mjs` no `predev`/`prebuild`). É isso que mantém o Lighthouse em 100. O painel `/admin` continua em Next/React. Design: `DESIGN.md` e `PRODUCT.md`.

## Rodar local

```bash
npm install
cp .env.example .env.local   # preencha
npm run dev
```

Sem as variáveis do Supabase o site abre com o cardápio inicial (fotos em `public/fotos`) e o pedido vai direto para o WhatsApp, sem salvar. O painel exige o Supabase.

## Configurar o Supabase (uma vez)

1. Crie um projeto (região `sa-east-1`).
2. SQL Editor → rode `supabase/migrations/0001_init.sql` e depois `0002_captions.sql`. Isso cria as tabelas, o bucket `produtos`, o cardápio inicial e as frases da Rovani embaixo de cada doce.
3. Authentication → Users → **Add user** com o e-mail e a senha da Roberta (marque *Auto confirm*).
4. Dê o papel de administradora (só pelo SQL; o usuário não consegue alterar isso sozinho):

   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'
   where email = 'email-da-roberta@exemplo.com';
   ```

5. Settings → API: copie a URL, a `anon key` e a `service_role key`.

## Deploy na Vercel

Importe o repositório e configure as variáveis:

| Variável | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | service role (só servidor) |
| `STORE_WHATSAPP` | `5519981100916` |
| `NEXT_PUBLIC_SITE_URL` | URL final do site |

## Como a conversão é medida

O navegador manda eventos para `/api/track` (sem cookies de terceiros): `page_view`, `product_view` (produto visto na tela), `add_to_cart`, `checkout_open`. O `order_created` é gravado pelo servidor quando o pedido é salvo. O painel conta **sessões únicas** em cada etapa.

A origem vem, nesta ordem: `utm_source` do link → navegador interno do Instagram/Facebook → referrer → "direto". Para separar a bio dos stories:

- Bio: `https://SEU-SITE/?utm_source=instagram&utm_campaign=bio`
- Stories: `https://SEU-SITE/?utm_source=instagram&utm_campaign=stories`

## Segurança

- Todas as tabelas têm RLS ligado e nenhuma política pública: só o servidor (service role) lê e grava.
- Preço e nome dos itens do pedido vêm do banco, nunca do navegador.
- O acesso ao painel exige `app_metadata.role = "admin"` e e-mail confirmado, checado no middleware e em cada ação do servidor.

## Pendências com a cliente

- Preços: os produtos entram como "Sob consulta". Cadastre em **Produtos**.
- Logo em alta: `public/logo-rovani.png` veio do Instagram (240 px). Troque pelo arquivo original.
- Fotos: vieram do Instagram em 504×630. Fotos originais ficam mais nítidas; troque pelo painel.
