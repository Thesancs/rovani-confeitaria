# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Seguidora no celular, pedindo pra si (principal):** vê um post ou story da @_rovani.doces, toca no link da bio e quer escolher de 1 a 5 doces em segundos, pelo navegador interno do Instagram.
- **Quem organiza festa ou evento:** aniversário, chá de bebê, confraternização. Pede em quantidade, com data marcada.
- **Empresas:** kits personalizados para presentear equipe ou clientes (ex.: Outubro Rosa).

## Product Purpose

Cardápio da Rovani Confeitaria (Paulínia, SP) em que a pessoa escolhe rápido os doces que quer e chega ao WhatsApp da Rovani com o pedido pronto, com itens, quantidades, total e dados de entrega. Sucesso é pedido enviado no WhatsApp; o painel mede essa conversão.

## Positioning

É a confeitaria da Roberta: tudo feito à mão, sob encomenda e com agenda limitada. Os doces são de autoria dela (Brownie Burger, Palha Italiana Cravejada, Cone Trufado, Copo da Felicidade, Bites de Brownie & Berry Supreme). O lema é "Amor em cada pedacinho".

## Operating Context

- Os pedidos já acontecem por direct e WhatsApp (19) 98110-0916. O site não cobra: a confirmação e o pagamento continuam no WhatsApp.
- Quase toda visita chega pelo link da bio, no navegador interno do Instagram, no celular.
- O cardápio muda por temporada (Natal, Páscoa, Dia das Mães, Dia dos Namorados) e por lançamento ("Deu a louca na confeiteira… o surto de novidades veio!").
- Também há os Festivais da Rovani, com tenda rosa.

## Capabilities and Constraints

- Stack: Next.js 15 + Supabase + Vercel (já em uso). Painel admin com conversão, pedidos e produtos com foto; precisa continuar funcionando.
- Preços: a Rovani vai informar; o site mostra preço e total quando cadastrado. Produto sem preço aparece como "sob consulta".
- Lighthouse 100 nas quatro categorias é requisito.

## Brand Commitments

- Logo (script bordô com coração sobre o "i", fundo rosa) e as cores do Instagram: rosa do logo, bordô da assinatura, rosé dos destaques dos stories.
- Jeito de falar dos posts: próximo, animado, com exageros carinhosos ("chocolatudo", "caprichado", "vos apresento essa beldade", "deu a louca na confeiteira", "Qual desses você escolheria primeiro? 👀"). Emojis fazem parte da voz no texto, não substituem ícones.

## Evidence on Hand

- Fotos do feed (mãos segurando os doces, arbustos com flores vermelhas ao fundo, luz natural) em `public/fotos/`, recortadas do Instagram em 504×630. Originais em alta ainda não recebidas.
- Logo só em 240 px (`public/logo-rovani.png`).
- Sem depoimentos coletados para o site; os comentários do Instagram existem, mas não foram autorizados. Não inventar avaliações, números de clientes ou prêmios.

## Product Principles

1. Escolher e pedir em menos de um minuto no celular, com uma mão.
2. O pedido chega pronto no WhatsApp: a Rovani não precisa perguntar nada básico de volta.
3. Soa como a Rovani do Instagram, não como uma loja genérica.
4. Rápido em rede móvel fraca: nada atrasa ver o doce e tocar em adicionar.

## Accessibility & Inclusion

WCAG AA: contraste, alvos de toque ≥44 px, funciona com leitor de tela e com movimento reduzido.
