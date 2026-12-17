# Design — Rovani Confeitaria

World: **vitrine com plaquinhas**, the display case of the confeitaria seen from the front, now in a delicate register (lace, cream paper, hairlines). Each sweet stands on a rosé glass ledge with a bordô price tag on a wooden stick; picking a sweet means touching its tag. Built code-led from the direction contract in `.impeccable/surfaces/src-app-site-page-tsx.md` (seed:632ef167a032ac2a).

Source of truth for the public page: `src/vitrine/vitrine.css` (tokens + components), `src/vitrine/render.ts` (markup), `src/vitrine/client.js` (behaviour). The admin panel shares the tokens through `src/app/globals.css` and is styled in `src/app/admin/admin.css`.

## Palette: delicate register (Dec 2026)

The user pinned the delicacy of a reference (Nuvem de Chocolate branding) while keeping Rovani's identity. Only the softness was borrowed: nothing of that brand (cloud mark, swirl icon) is reused.

| Token | Value | Role |
| --- | --- | --- |
| `--papel` | `#fdf6f1` | Page ground: cream paper with a rosé 24px grid (`--grade`) |
| `--algodao` | `#fcdde4` | Cotton-pink fields: top band, kits tray, footer |
| `--rosa` | `#f9b8c9` | Logo pink: buttons on bordô, selection |
| `--rosa-claro` | `#fff0f3` | Tag card ground |
| `--rose` / `--rose-texto` | `#c8707f` / `#a8495a` | Story-highlight rosé: hairlines, icons, dashed stitching, script captions |
| `--caramelo` | `#c9905f` | Wooden stick only |
| `--bordo` | `#7b2236` | Signature wine: headings, primary buttons, order bar, active tag |
| `--renda` | `#ffffff` | Lace and plate white |

Rules: bordô is the ink, not a field. The only bordô surfaces are the order bar, the primary buttons and a tag that is in the box. Large areas stay cream or cotton pink. Secondary text is `#7a4553`.

## Type

- **Corben 700** (headings and h1), a soft rounded serif. `clamp(2rem, 8.2vw, 4.4rem)` for h1; on mobile the h1 always takes two lines, with the script word on its own line, so the font swap cannot reflow it.
- **Nunito** (variable; body, UI, prices with tabular numerals).
- **Yellowtail**: the logo's signature. Used for the sweet name on the tag, the script word in headings, Rovani's quotes and the footer line.
- All three are self-hosted in `public/fonts`, subset to Latin plus Portuguese punctuation, and not preloaded. Metric-matched fallbacks use `local("Arial")`, `local("Liberation Sans")` and `local("Roboto")` so the layout does not shift on swap (CLS 0.001).

## Components

- **Barra superior**: sticky, 60px (68px desktop), cotton pink with a lace edge that only shows once the page scrolls under it. Bordô vector logo centered (`public/logo-rovani.svg`), Instagram and WhatsApp as 44px rosé-ringed circles at the sides.
- **Hero (palco)**: a magazine-cover composition. Roberta is cut out from her feed photo (`public/fotos/roberta-recorte.webp`, alpha matte from two segmentation models merged so the sweet in her hand survives, waist faded into the band). The Rovani logo sits behind her as an embossed gold masthead (`public/logo-ouro.svg`, traced to a vector from her logo file) with a warm light halo and a soft gold glow. A band of light passes through the gold every 7s (`logo-mascara.svg` as the CSS mask), and three small sparkles twinkle. Gold is used only here: `#fff3c8 → #e7c272 → #b88a35 → #f1d58e → #9a6d22`, depth `#8a5d1b`.
- **Top band**: cotton pink with a scalloped lace edge hanging below. Below the hero come only the category highlights, then the products. No visible headline or intro copy (user request); the h1 is screen-reader only.
- **Destaques**: white rings with a rosé hairline, like Instagram highlights.
- **Shelf title**: centered Corben between two line-drawn hearts (`--coracao`, the logo's heart with a small spiral).
- **Doce**: photo in a white "plate" (5px white border, radius 22) over a lace doily strip (`.ledge`), then the tag. No description or caption on the page (kept in the data for the admin and WhatsApp).
- **Plaquinha**: soft pink card with a rosé hairline, inner dashed stitching, a hole and a caramel stick. Name in script, price in Nunito 900, bordô pill "Quero". In the box, it turns bordô with pink ink and shows "N na caixa".
- **Kits tray**: a cotton-pink tray with dotted lace at top and bottom.
- **Estampa**: a repeating line-icon band (heart, cone, docinho, brownie) in rosé above the footer. It drifts sideways with scroll.
- **Comanda**: bordô bar (docked right at ≥1024px), sheet on grid paper with white fields, dashed separators, and the WhatsApp message in a white bubble.

## Motion

One authored sequence, CSS and Web Animations only:
- Entrance: h1 rises, the script word signs in (clip + rotate), highlight rings turn on, photos settle onto the ledge, tags are staked in from above.
- Scroll-driven (`animation-timeline: view()`) for photos, tags and shelf titles below the fold, with time-based fallbacks.
- Signature moment: on "Quero" the sweet's photo flies in an arc into the comanda box, and the box bumps.
- The step arrow blinks twice, then drifts.
- Everything is off under `prefers-reduced-motion`. Content is visible by default; only the tags start transparent.

## Performance rules (Lighthouse 100)

- The public page ships no framework JS. `src/app/route.ts` returns HTML with CSS and an ~8KB script inlined, minified by `scripts/build-vitrine.mjs` (runs on predev/prebuild). ISR every 60s.
- The LCP photo is preloaded with `fetchpriority=high`; other photos are lazy and go through `/_next/image` (AVIF/WebP). Do not preload fonts: it delays the LCP photo and caused layout shift in tests.
- Offscreen shelves and the closed form use `content-visibility`.
- Avoid `Intl` time-zone and locale calls in the client script: they cost about 70ms on a throttled phone.

## Not canonized

The slight overshoot `--sway` is used only on the tag being staked and on the Conferir button; it is not a general easing.
