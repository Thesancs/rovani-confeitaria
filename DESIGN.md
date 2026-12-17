# Design — Rovani Confeitaria

World: **vitrine com plaquinhas**, the display case of the confeitaria seen from the front. Each sweet stands on a rosé glass ledge with a bordô price tag on a wooden stick; picking a sweet means touching its tag. Built code-led from the direction contract in `.impeccable/surfaces/src-app-site-page-tsx.md` (seed:632ef167a032ac2a).

Source of truth for the public page: `src/vitrine/vitrine.css` (tokens + components), `src/vitrine/render.ts` (markup), `src/vitrine/client.js` (behaviour). The admin panel shares the tokens through `src/app/globals.css` and is styled in `src/app/admin/admin.css`.

## Palette: two inks from the Instagram

| Token | Value | Role |
| --- | --- | --- |
| `--rosa` | `#f9b8c9` | Logo pink. Ink on bordô (headline, price, tag buttons), active tag ground |
| `--rosa-fundo` | `#fbd0dc` | Page ground |
| `--rosa-claro` | `#fde3ea` | Order sheet ground |
| `--rose` | `#c8707f` | Story-highlight rosé: only where the two inks meet (ledges, off-register edge of the active tag, the strip under the top band) |
| `--bordo` | `#7b2236` | Signature wine. Top band, tags, order bar, primary text on pink |
| `--bordo-fundo` | `#5e1527` | Footer, pressed states |
| `--bordo-ink` | `#47101d` | Body text on pink |

Rules:
- Two inks only. Any third colour has to come from them overlapping (`--rose`). No cream, no kraft, no WhatsApp green: the send button is bordô with the WhatsApp mark.
- Color is committed at page scale: the ground is pink and whole regions are bordô (top band, kits shelf, order bar, footer).
- Contrast: bordô on `--rosa-fundo` ≈ 7:1; `--rosa` on bordô ≈ 6.4:1. Secondary text on pink is `#6c2f3d`, never gray.

## Type

- **Bricolage Grotesque** (variable, self-hosted `public/fonts/bricolage.woff2`). Display at weight 800, `wdth` 85, tracking −0.035 to −0.04em: h1 `clamp(2.6rem, 11.5vw, 5.6rem)`, shelf titles `clamp(1.8rem, 7vw, 3.4rem)`. Body 1rem/1.5. Prices and counts use tabular numerals.
- **Yellowtail** (self-hosted `public/fonts/yellowtail.woff2`): the signature voice of the logo. Used for the sweet's name on the tag, the script word in headings ("hoje?", "a Rovani monta"), Rovani's own captions under each sweet, and the footer line. Never for UI controls.
- Fallback faces with metric overrides (`Bricolage Fallback`, `Yellowtail Fallback`) keep layout shift at zero. Fonts are not preloaded: the LCP photo goes first.

## Components

- **Top band**: bordô, bottom radius 32/48px, rosé strip offset under it. Logo in a pink ring, handle, h1 with the script word, a lede that opens with the time-of-day greeting (Paulínia time, UTC−3).
- **Destaques**: Instagram highlight circles (pink ring, bordô inner border) linking to each shelf.
- **Doce**: photo (6:5, radius 18/18/3/3) standing on a 14px rosé glass **ledge**. Neighbouring ledges touch and read as one shelf per row. Badge pill top-right.
- **Plaquinha (tag)**: bordô card, radius 14/14/14/4, a wooden stick going up into the photo, a punched hole, rotation −2.5° / +2° alternating. Name in script, price in sans (or "sob consulta"), full-width pink "Quero" pill (44px). **Active state**: the card flips to pink with bordô ink and a 4px rosé off-register edge (the only hard offset in the system), and the stepper shows "N na caixa".
- **Kits shelf**: the same parts with inverted inks on a bordô field.
- **Comanda bar**: fixed bordô bar at the bottom on mobile; docked top-right (372px) at ≥1024px with the page padded right. It holds the three steps with an SVG arrow marking the current one, the box count (pink rotated square), the total and "Conferir".
- **Comanda sheet**: bottom sheet (side panel at ≥1024px) with the lines, minimal fields (name, WhatsApp, pickup or delivery plus neighbourhood, date, note) and a white speech bubble showing the literal WhatsApp message as it is written.

## Motion

One authored sequence, CSS and Web Animations only:
- Entrance: h1 rises, the script word signs in (clip + rotate), highlight rings turn on, photos settle onto the ledge, tags are staked in from above.
- Scroll-driven (`animation-timeline: view()`) for photos, tags and shelf titles below the fold, with time-based fallbacks.
- Signature moment: on "Quero" the sweet's photo flies in an arc into the comanda box, and the box bumps.
- The step arrow blinks twice, then drifts.
- Everything is off under `prefers-reduced-motion`. Content is visible by default; only the tags start transparent.

## Performance rules (Lighthouse 100)

- The public page ships no framework JS. `src/app/route.ts` returns HTML with CSS and an ~8KB script inlined, minified by `scripts/build-vitrine.mjs` (runs on predev/prebuild). ISR every 60s.
- The LCP photo is preloaded with `fetchpriority=high`; other photos are lazy and go through `/_next/image` (AVIF/WebP).
- Offscreen shelves and the closed form use `content-visibility`.
- Avoid `Intl` time-zone and locale calls in the client script: they cost about 70ms on a throttled phone.

## Not canonized

The overshoot easing `--pop` on the tag stake and the count bump is flagged by the detector as bouncy. It is kept as a deliberate physical sway, but it is not a general easing for the system.
