---
version: 1
slug: "src-app-site-page-tsx"
primary_target: "src/app/(site)/page.tsx"
related_targets: []
---

# Surface: cardápio (/)

Scope: página única do cardápio da Rovani Confeitaria. Modo do visitante: Persuade (a visitante decide e envia o pedido).
Público: seguidora no celular vinda do link da bio (navegador do Instagram); também festa/evento e empresas.
Ação: escolher doces e quantidades e enviar o pedido pronto no WhatsApp.
Restrições: Lighthouse 100 nas quatro categorias; painel admin e /api continuam iguais; cores e voz do Instagram da Rovani; fotos reais do feed.
Pendências: preços (a Rovani vai passar), logo em alta, fotos originais.

## Direction contract

THESIS: o cardápio é a vitrine da confeitaria vista de frente: prateleiras com cada doce espetado numa plaquinha de preço, e escolher é tocar a plaquinha. Recusa o grid de cards de app de delivery e o hero com headline + botão.

OWN-WORLD: duas tintas do Instagram, rosa do logo (#F9B8C9) e bordô da assinatura (#7A1F33); onde se cruzam, rosé dos destaques. Prateleiras são faixas rosé com borda de vidro (reflexo diagonal); plaquinhas são etiquetas bordô recortadas com palito, nome em script de assinatura e preço em algarismos grandes. Sem creme, sem kraft.

STORY: a visitante reconhece a Rovani do Insta em um segundo, vê a vitrine cheia, toca nas plaquinhas dos doces que quer (a plaquinha vira "2 na caixa"), vê a comanda se escrever sozinha embaixo como a mensagem do WhatsApp e toca em "Mandar no Zap".

FIRST VIEWPORT: topo bordô curto com o logo redondo e uma frase na voz dela ("Deu vontade? Escolhe aí 👀"); logo abaixo, já no primeiro viewport, a primeira prateleira da vitrine com 2 doces e suas plaquinhas tocáveis; a comanda fixa no rodapé, sempre visível, com a seta apontando o próximo passo. Ação primária: a plaquinha (adicionar) e a comanda (enviar).

FORM: vitrine de confeitaria com plaquinhas de preço, candidata 7 de 7 da lista, seed:632ef167a032ac2a.
- Raise (Risografia, declinada): disciplina de duas tintas; a terceira cor só aparece onde rosa e bordô se cruzam, e o estado ativo é a tinta saindo de registro.
- Raise (Game Boy, declinada): uma seta sempre marca o próximo passo (escolher → conferir → mandar).
- Raise (Terminal fósforo, declinado): o estado se imprime sozinho: a comanda é o texto real da mensagem do WhatsApp, escrita ao vivo, em vez de um resumo de carrinho.
- Raise (HyperCard, declinado): cada doce tem endereço próprio (/#brownie-burger) para usar como link no story.
- Raise (Cidade adormecida, declinada): a página sabe a hora local e cumprimenta como ela ("Bom dia!", "Bateu a vontade da noite?").
- Raise (Colcha de memória, declinada): cada doce carrega sua legenda de origem, a frase do próprio post dela.
Motion: estilo hyperframes, uma sequência coreografada na entrada (prateleira acende, doces deslizam, plaquinhas espetam) e scroll-driven nas prateleiras; tudo em CSS/WAAPI, sem biblioteca.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Direction update (Dec 2026, pinned by the user)

seed: none (pinned) — "Está aqui um exemplo de design system que quero seguir, delicadeza, mas mantendo a comunicação da marca" (reference: behance.net/gallery/124416803/NUVEM-DE-CHOCOLATE-BRANDING).
OWN-WORLD (revised): the same vitrine (shelves, tags on sticks, comanda) in a delicate register: cream grid paper, cotton pink fields, scalloped lace from Rovani's own lace cups, rosé hairlines and line icons, Corben + Nunito + the Yellowtail signature. Bordô is ink and action only. Rovani's colors and voice stay; nothing of the reference brand is reused.
