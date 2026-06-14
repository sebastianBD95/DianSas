# Handoff: Marketing Landing Page (`landing` feature)

> Read this with `../design_handoff_pricing/README.md` — that file holds the **shared design tokens, the `Button` variants, the shared `SiteNav`/`SiteFooter`, the grain overlay, and the global architecture rules**. This document only covers what is specific to the Landing page and does not repeat the token table.

## Overview
The public **home/landing page** for **Emite**, a Colombian DIAN e-invoicing SaaS. Single scrolling page: dark hero with an animated invoice mock + live stat counters, a trust-logo strip, three feature cards, a 3-step "how it works" diagram, an inline pricing block (monthly/annual toggle), an FAQ accordion, a closing CTA band, and the shared footer. Spanish (`lang="es"`), COP currency, audience = Colombian SMEs/freelancers/restaurants.

## About the Design Files
`reference/Emite - Landing.html` is a **hi-fi HTML/CSS/JS prototype** showing the intended look and behavior — **not production code to ship**. Recreate it inside the target codebase using its component library, routing, and data layer (see architecture in the pricing handoff). Lift exact hex/spacing/type/copy from the reference and this README.

## Fidelity
**High-fidelity.** Colors, type, spacing, motion, and copy are final. The only "fake" parts: stat numbers and the mock invoice are hardcoded sample data; nav/CTA targets are plain `<a href>` to sibling HTML files and must become real routes.

---

## Target Architecture (this feature)
Vertical slice under `src/features/landing/`. It exceeds ~10 files, so sub-divide:

```
src/features/landing/
  components/
    Hero.tsx                 # dark hero: copy column + InvoiceMock + StatBar
    InvoiceMock.tsx          # the tilted dashboard/invoice card (static sample)
    StatBar.tsx              # 4 animated counters
    Counter.tsx              # single count-up number (IntersectionObserver)
    TrustLogos.tsx           # "Usado por empresas…" + 6 abstract SVG marks
    FeatureGrid.tsx          # 3 feature cards
    FeatureCard.tsx
    StepsHowItWorks.tsx      # 3 numbered steps with connector arrows
    PricingBlock.tsx         # inline pricing (reuses pricing feature — see note)
    FaqAccordion.tsx / FaqItem.tsx
    FinalCta.tsx
  hooks/
    useRevealOnScroll.ts     # shared IntersectionObserver stagger (candidate for src/shared)
    useCountUp.ts            # count-up animation, reduced-motion aware
  data/
    landing.content.ts       # all copy/stat/feature/faq strings as typed data
  landing.page.tsx           # THIN: composes SiteNav + sections + SiteFooter
```

- **Cross-feature:** the inline pricing block duplicates the Pricing feature's plans. Don't re-model it — import `Plan` data + `PlanCard`/`BillingToggle` from `features/pricing` and render the compact variant here. `SiteNav`, `SiteFooter`, `Button`, icons, grain come from `src/shared`.
- **Reveal + count-up hooks** are used here and could be reused → if a third feature needs them, promote to `src/shared/hooks`.
- **Client boundaries:** `SiteNav` (scroll/menu), `StatBar`/`Counter`, `FaqItem`, `BillingToggle` are the only interactive leaves → `'use client'`. Hero copy, feature cards, steps, footer are static/server-rendered.

---

## Sections (top → bottom)

### 1. Site Nav (shared)
Same component as Pricing. On Landing, **no** link is in active state until scrolled to a section (optional scrollspy). Links: Características → `#features`, Precios → Pricing route, Cómo funciona → `#steps`, FAQ → `#faq`. Logo → top. "Iniciar sesión" → Login. "Empezar gratis" / hero "Crear cuenta gratis" → Signup/Login. Transparent → `.solid` at `scrollY>30` (see pricing README for exact values).

### 2. Hero (`Hero`)
- **Layout:** dark `--ink` section, `padding:150px 0 70px`. Two-column grid `1.05fr 0.95fr`, gap 56px, vertically centered. Collapses to one column ≤980px (mock below copy, centered).
- **Background:** same grain overlay (`opacity:.045`, overlay blend) + a radial glow top-right (`radial-gradient(circle, rgba(17,96,60,.55), transparent 62%)`, 720×720, at `top:-20%; right:-10%`).
- **Badge:** pill, 1px `rgba(230,178,60,.4)` border, bg `rgba(230,178,60,.08)`, `--gold-soft` text, mono 11.5px. Leading 15px gold circle with `--ink` "✓". Copy: **"Proveedor Tecnológico habilitado por DIAN"**.
- **H1:** Spectral 700, `clamp(44px,6.4vw,78px)`, white, line-height .98, letter-spacing −0.025em. Copy: **"Factura electrónica."** / line break / **"Sin el dolor."** — second line is `.accent` (Spectral italic 600, `--gold`).
- **Sub:** `clamp(17px,1.5vw,20px)`, `--on-dark-muted`, max-width 520px. Copy: **"Emite facturas válidas ante la DIAN en segundos, desde una interfaz limpia. Sin tecnicismos, sin sorpresas. Desde $49.000 al mes."**
- **CTAs:** primary "Crear cuenta gratis →" (→ Signup/Login) + ghost-dark "Ver cómo funciona" (→ `#steps`).
- **Note line:** 13px `--on-dark-muted`, bold "14 días gratis." + " Sin tarjeta de crédito."

#### Invoice Mock (`InvoiceMock`) — signature visual
A stylized browser card, **tilted in 3D**: `transform: perspective(1600px) rotateY(-9deg) rotateX(3deg)` (reset to flat ≤980px). Background `#FCFAF4`, radius 18px, big shadow `0 40px 80px -30px rgba(0,0,0,.6)`.
- **Browser bar:** 3 dots (`#D8D0BD`) + mono URL "app.emite.co/facturas/FE-1042".
- **Body:** title "Factura FE-1042" (Spectral 19px) + mono "Emitida · 28 may 2026"; status pill top-right "Aceptada DIAN" with a **pulsing** green LED (`@keyframes pulse` opacity 1↔.4, 2s).
- **Meta grid** (2 col): Cliente "Café del Andén S.A.S" / NIT "901.455.302-1" / Forma de pago "Transferencia" / Vence "12 jun 2026". Keys = mono 10px uppercase `#A39A85`, values = 14px 600.
- **Line items** (dashed top border): "Plan de hosting · mensual" $210.000 / "Diseño de identidad" $640.000 / "IVA (19%)" $161.500.
- **Total** row: Spectral 26px "$1.011.500".
- **CUFE** caption: mono 9.5px, `--paper-2` bg, "CUFE 8f3a2c91d4e7…b09f · XML UBL 2.1 firmado · entregado a contacto@cafedelanden.co".
- **Floating chip** (`.mock-float`) bottom-left, overlapping: dark `--ink` card, green icon square with gold check, "ENVIADA A DIAN" (mono 9px) / "en 1,8 segundos" (13px). Treat as a static presentational component (sample data, not live).

#### Stat Bar (`StatBar` + `Counter`)
Row under the hero grid, `margin-top:72px`, top hairline `rgba(237,231,215,.12)`, 4 equal columns (2×2 on mobile). Each stat: big Spectral number `clamp(30px,3.4vw,42px)` white + label 13px `--on-dark-muted`. **Count-up on scroll into view** (`useCountUp`, ~1.6s, ease-out cubic):
- `12.400+` — "Facturas emitidas" (suffix `+`)
- `340` — "Empresas activas"
- `99,7%` — "Uptime de la plataforma" (1 decimal, comma; suffix `%`)
- `< 2h` — "Tiempo de respuesta soporte" (the "<" and "h" are static; only `2` counts up)

> Number formatting: `toLocaleString('es-CO')` → dot thousands separator; decimals use a comma (`99,7`). Keep this in a shared `formatNumber` util. Counters must respect `prefers-reduced-motion` (show final value immediately).

### 3. Trust Logos (`TrustLogos`)
Section `--paper`. Centered mono label **"Usado por empresas en todo Colombia"**. Row of **6 fictional brands**, each = a small abstract `--green` SVG mark + Spectral name: **Andina, Verbena, Quindío Co., Cumbre, Solar, Macondo**. Row `opacity:.82`, wraps on small screens. These are placeholder/abstract logos — keep them as inline SVG components, not image files.

### 4. Features (`FeatureGrid` + `FeatureCard`)
Section `--cream`. Left-aligned section header: eyebrow "Características", H2 **"Todo lo que necesitas para facturar. Nada que no."**, sub paragraph. 3-col grid (1 col ≤980px), gap 24px.
- **Card:** `--paper` bg, 1px `--line`, radius 24px, padding `34px 30px`. Hover `translateY(-6px)` + shadow + border→`--green`.
- **Icon:** 54px `--ink` rounded square, 26px `--gold`-stroke icon.
- Three cards (title / body / mono tag):
  1. **Emite en segundos** — "El XML UBL 2.1 se genera automáticamente, se firma digitalmente y se envía a la DIAN en tiempo real. Tú solo escribes el monto." — tag "XML UBL 2.1 · firma digital"
  2. **Dashboard completo** — "Historial de facturas, clientes, productos y reportes. Filtra, exporta y consulta el estado DIAN de cada documento, todo en un solo lugar." — tag "Clientes · productos · reportes"
  3. **API para desarrolladores** — "Integra la facturación electrónica directamente en tu propio sistema con nuestra REST API documentada, webhooks y entorno de pruebas." — tag "REST · webhooks · sandbox"
- Tag = `.feat-tag` mono 11px `--green` on `rgba(13,74,47,.07)` pill.

### 5. How It Works (`StepsHowItWorks`)
Section `--paper`. Centered header: eyebrow "Cómo funciona", H2 **"De cero a facturando en menos de 10 minutos"**. 3-col grid (1 col ≤980px). Between steps (desktop) a **gold arrow** connector (a rotated bordered square at the column's right edge — hide on mobile).
- Each step: 56px circle, 1.5px `--green` border, Spectral number `--green`, `--cream` fill; H3; body; a dark `--ink` time chip with gold mono text.
  1. **Registra tu empresa** — "Ingresa tu NIT y los datos de habilitación DIAN. Te guiamos paso a paso por el proceso, sin formularios eternos." — "⏱ 5 minutos"
  2. **Crea y emite tu factura** — "Selecciona el cliente, agrega los ítems y emite. El documento se firma y se envía a la DIAN automáticamente." — "⏱ 30 segundos"
  3. **Tu cliente la recibe** — "El PDF y el XML llegan al correo de tu cliente al instante. Con CUFE, código QR y validez legal completa." — "⚡ Automático"

### 6. Pricing block (`PricingBlock`)
Section `--ink` (dark), centered header: eyebrow "Precios", H2 **"Precios honestos. Más bajos que la competencia."**, sub "Sin costos de instalación ni letra pequeña. Cambia o cancela tu plan cuando quieras." Then the monthly/annual toggle and 3 plan cards.
- **Reuse the Pricing feature.** Same plan data, same toggle behavior (monthly/annual −20%). This dark inline variant shows **4 features per card** (a shorter list than the dedicated Pricing page's 5). Plans: Básico $49.000 (ghost-dark CTA), **Pro $99.000 featured** "★ Más popular" (primary CTA), Empresa $249.000 (ghost-dark CTA). All CTAs → Signup. Annual values: 39.200 / 79.200 / 199.200. Don't fork the toggle logic — share the same `useBilling`/`billing` state used on the Pricing page.

### 7. FAQ (`FaqAccordion` + `FaqItem`)
Section `--paper`. Two columns `0.8fr 1.2fr` (stack ≤980px). Left header: eyebrow "Preguntas frecuentes", H2 **"Lo que todos preguntan"**, sub with WhatsApp note. Right: single-open accordion, same ±icon mechanics as the Pricing FAQ (see pricing README). Content:
1. **¿Necesito ser Proveedor Tecnológico para usar Emite?** — "No. Emite ya está habilitado por la DIAN como Proveedor Tecnológico. Tú solo necesitas tener tu empresa registrada y nosotros nos encargamos de toda la parte técnica de la facturación electrónica."
2. **¿Cómo es el proceso de habilitación con DIAN?** — "Te guiamos paso a paso dentro de la plataforma. Cargas tus datos, generamos el set de pruebas que exige la DIAN y, una vez aprobado, quedas habilitado para facturar en producción. La mayoría de empresas lo completa el mismo día."
3. **¿Puedo facturar el mismo día que me registro?** — "En la mayoría de los casos, sí. Si tu empresa ya cuenta con resolución de facturación vigente, puedes empezar a emitir en minutos. Si necesitas habilitarte desde cero, el proceso de pruebas con la DIAN suele tomar unas pocas horas."
4. **¿Qué pasa si la DIAN rechaza una factura?** — "Te avisamos al instante con el motivo exacto del rechazo, en lenguaje claro. Corriges el dato señalado y la reenvías con un clic. Nuestras validaciones previas evitan la gran mayoría de los rechazos antes de que ocurran."
5. **¿Tienen API para integrar con mi propio sistema?** — "Sí. El plan Empresa incluye acceso completo a nuestra REST API, con webhooks, llaves de prueba y un entorno sandbox para que integres la facturación en tu software sin afectar tus datos reales."
6. **¿Puedo cancelar en cualquier momento?** — "Claro. No hay contratos de permanencia ni penalidades. Cancelas desde el panel cuando quieras y conservas el acceso a tu historial de documentos. Empezar es gratis durante 14 días, sin tarjeta de crédito."

### 8. Final CTA (`FinalCta`)
Section `--green`, centered, grain overlay. H2 **"Tu próxima factura puede salir en segundos."** ("segundos." = `.accent`, `--gold-soft` italic). Sub "Únete a las 340 empresas colombianas que ya facturan sin complicaciones." Primary gold button **"Empezar ahora — gratis por 14 días"** → Signup. Mono note "Sin tarjeta de crédito · Cancela cuando quieras".

### 9. Footer (shared)
Same `SiteFooter` as all pages (see pricing README).

---

## Interactions & Behavior
- **Reveal-on-scroll (`useRevealOnScroll`):** every `.reveal` element fades+rises (`opacity 0→1`, `translateY(26px)→0`, 0.8s ease) when it enters the viewport, **staggered 90ms** among siblings (`threshold 0.12`, `rootMargin 0 0 -40px`). Hero elements appear immediately. **Degrade gracefully:** reduced-motion or no-JS → content visible (never stuck at `opacity:0`).
- **Count-up (`useCountUp`):** stat numbers animate 0→target once, on first intersection; reduced-motion shows final value.
- **Nav scroll/solid + mobile menu:** identical to Pricing.
- **Pricing toggle:** shared with Pricing feature.
- **FAQ accordion:** single-open, animated height, `prefers-reduced-motion` aware.
- **Anchor links** (`#features`, `#steps`, `#faq`) → smooth-scroll; in the app, use in-page anchors with `scroll-behavior:smooth` and a scroll-margin offset for the fixed nav.

## State
- `navSolid`, `mobileMenuOpen` — in `SiteNav`.
- `billing` — shared with pricing.
- `openFaqId` — in `FaqAccordion`.
- Reveal/counter state is local to their hooks.
- **No remote data** strictly required, but model copy/stats/features/faq as typed content in `landing.content.ts` (DTO-shaped) so they can later come from a CMS; provide loading/empty/error states if/when sourced remotely.

## Styling, tokens, buttons, grain
**All shared values live in `../design_handoff_pricing/README.md`** (color tokens, font stack/scale, spacing, radius, motion easing, the four `Button` variants, grain overlay). Landing-specific notes:
- Hero/mock use a one-off light surface `#FCFAF4` and meta-key gray `#A39A85` (mock chrome only — not global tokens).
- The 3D mock tilt and the pulsing LED are the two custom effects unique to this page; gate the pulse/tilt behind `prefers-reduced-motion` (flatten + stop pulse).

## Performance
- Code-split the route; the hero mock and counters are light. Lazy-load nothing critical above the fold.
- Don't run the count-up or reveal observers when off-screen; disconnect observers after firing.
- Fonts: preconnect + `display:swap`, subset to used weights (see pricing README).
- Avoid layout thrash from the scroll listener — use a passive listener and a class toggle only.

## Accessibility
- Real `<nav>`, `<button>`, `<a>`. One `<h1>` (hero); sections use `<h2>`, cards/steps `<h3>`.
- Abstract logos are decorative → `aria-hidden` (or `alt=""`), since the brand names are also rendered as text.
- Stat counters: expose the final value to screen readers (render the real number in the DOM; animation is visual only) and respect reduced-motion.
- FAQ buttons: `aria-expanded` + `aria-controls`; answer region labelled by its question.
- The mock invoice is decorative sample data → mark `aria-hidden` so SR users aren't read fake figures, OR give it a concise label.

## What to avoid
- Don't ship the single HTML file; split into the feature structure above.
- Don't re-implement the pricing plans/toggle here — reuse `features/pricing`.
- Don't leave `.reveal` elements at `opacity:0` without the JS/observer (no-JS must show content).
- Don't assume hover on touch; card lifts are enhancements only.

## Assets
- **No image files.** Logo = text + CSS dot. All icons (badge check, feature glyphs, step arrows, trust marks, mock icons, social) are inline SVG → move to `shared/components/Icon/`. Grain is a generated SVG data-URI.
- Fonts: Spectral, Hanken Grotesk, IBM Plex Mono. Literal glyphs in copy: ✓, ★, ⏱, ⚡, 🇨🇴, →.

## Files
- `reference/Emite - Landing.html` — full prototype with exact CSS and the vanilla-JS for nav/reveal/counters/accordion/toggle. Read alongside this README.
