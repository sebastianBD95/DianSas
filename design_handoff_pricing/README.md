# Handoff: Pricing Page (`pricing` feature)

## Overview
A public, marketing-facing **Pricing page** for **Emite**, a Colombian DIAN e-invoicing SaaS. It presents three subscription plans (Básico, Pro, Empresa) with a monthly/annual billing toggle (−20% annual), a full feature-comparison table, a pricing FAQ accordion, a closing CTA, and the shared site nav + footer.

The page is in Spanish (`lang="es"`), targets Colombian SMEs, and uses COP currency formatting (`$49.000` = 49,000 pesos, dot as thousands separator).

---

## About the Design Files
The file in `reference/Emite - Precios.html` is a **design reference created in HTML/CSS/JS** — a prototype that shows the intended look and behavior. It is **not production code to copy directly**.

Your task is to **recreate this design inside the target codebase's existing environment** (React/Next, Vue, etc.), using its established component library, routing, and data layer. If no frontend environment exists yet, choose an appropriate stack (the architecture rules below assume a React + TypeScript app, optionally Next.js / Ionic React for mobile) and implement it there.

Lift exact values (hex, spacing, type, copy) from this README and the reference file. Do **not** ship the single HTML file as-is.

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, and interactions are settled. Recreate the UI pixel-perfectly using the codebase's libraries and patterns. The only things deliberately faked in the prototype are: the data (hardcoded plan/feature values — should come from a typed source), and navigation targets (plain `<a href>` to sibling HTML files — should become real routes).

---

## Target Architecture (required)

This handoff must be implemented as a **vertical slice** following the rules below. Everything for the pricing page lives under one feature folder; truly shared primitives go to `src/shared/`.

```
src/
  features/
    pricing/
      api/
        pricing.api.ts          # fetch plans + feature matrix (typed), error-normalized via shared lib/api
      components/
        PricingHero.tsx         # dark hero + heading + BillingToggle
        BillingToggle.tsx       # monthly/annual switch (controlled)
        PlanCard.tsx            # one plan; props: plan, billing, featured
        PlanCardList.tsx        # renders 3 PlanCards from data
        CompareTable.tsx        # full feature matrix; reads same data
        PricingFaq.tsx          # accordion list
        FaqItem.tsx             # single controlled accordion row
        FinalCta.tsx            # closing call-to-action band
      hooks/
        useBilling.ts           # 'monthly' | 'annual' state + derived price selector
        usePlans.ts             # data loading (loading/empty/error states)
      types/
        pricing.types.ts        # Plan, BillingCycle, FeatureRow, FeatureValue DTOs
      utils/
        formatCop.ts            # number -> "$49.000" (es-CO)
      pricing.page.tsx          # THIN page: composes containers + data loading only
  shared/
    components/
      SiteNav.tsx               # used by every marketing page (see note)
      SiteFooter.tsx
      Button.tsx                # .btn variants -> <Button variant="primary|ghost|ghostDark|green">
      Icon/Check.tsx, Icon/Dash.tsx
    styles/
      tokens.css                # design tokens below (single source of truth)
    lib/
      api.ts                    # base URL, auth headers, error normalization
```

### Architecture rules applied here
- **Feature-oriented:** the whole pricing slice is self-contained under `features/pricing/`. It owns its components, hooks, api, types, utils.
- **Sub-divide past ~10 files:** pricing already exceeds 10 files, so it is split into `components/ hooks/ api/ utils/ types/` (as above) rather than a flat folder.
- **Cross-feature imports are explicit:** `SiteNav`/`SiteFooter`/`Button`/icons are used by Landing, Login, and Pricing — three+ features — so they belong in `src/shared/`, not in `pricing/`. Import them as `@/shared/...`. The nav's "Características / Cómo funciona / FAQ" links point into the Landing feature's routes; import those route constants explicitly from the landing feature rather than hardcoding strings.
- **Colocate:** `formatCop`, `useBilling`, and `pricing.types` stay inside the feature because nothing else uses them yet. Promote to `shared/` only if a second feature needs them.
- **Thin page file:** `pricing.page.tsx` only calls `usePlans()` and composes `<PricingHero/> <PlanCardList/> <CompareTable/> <PricingFaq/> <FinalCta/>`. No business logic, no large JSX trees, no fetch calls inline.
- **Client boundaries:** only `BillingToggle`, `FaqItem`, `SiteNav` (mobile menu + scroll state) need interactivity → mark those `'use client'` (Next) / keep them as the only stateful leaves. `PlanCard`, `CompareTable` rows, hero copy, footer are static structure and can stay server-rendered; pass `billing` down as a prop and let the toggle live in a small client island, OR hoist `useBilling` into a thin client wrapper around the price-bearing pieces. Prefer keeping the static feature matrix server-side.

---

## Screens / Views

This is a single scrolling page composed of 6 stacked sections. Max content width **1200px**, centered, **28px** horizontal gutter (20px on ≤760px).

### 1. Site Nav (shared)
- **Purpose:** global marketing nav; "Precios" link is in active state on this page.
- **Layout:** `position: fixed; top:0; z-index:100`, full width, **74px** tall, flex space-between. Logo left, link group center-right, login link + primary CTA + burger right.
- **Transparent → solid on scroll:** starts transparent (over the dark hero). After `window.scrollY > 30`, add a `.solid` class: background `rgba(10,28,19,.82)`, `backdrop-filter: blur(14px) saturate(140%)`, bottom border `rgba(237,231,215,.1)`.
- **Logo:** "Emite" + a 9px gold dot. Spectral 700, 26px, color `--on-dark`, letter-spacing −0.02em. The dot is `margin-bottom:14px` so it sits like a period top-aligned to the cap height.
- **Links:** Hanken 500, 14.5px, color `--on-dark-muted`; hover → `--on-dark`. Active link ("Precios") → `--gold`.
- **Nav right:** "Iniciar sesión" ghost text link → Login route; "Empezar gratis" primary button → Signup/Login route.
- **Mobile (≤760px):** hide link group + login; show burger (3 bars, 22×2px, `--on-dark`). Burger toggles a `.mobile-menu` panel that slides down from under the nav (`transform: translateY(-130%)` → `0`, 0.4s), background `--ink-2`, links stacked with hairline dividers.

### 2. Pricing Hero (`PricingHero`)
- **Purpose:** title + billing toggle; sets the dark tone the plan cards overlap into.
- **Layout:** dark section, `padding: 140px 0 90px`, text centered, inner max-width 720px.
- **Background:** base `--ink` (#0A1C13). Two overlays:
  - SVG fractal-noise **grain**: `feTurbulence baseFrequency=0.85 numOctaves=2`, `opacity:.045`, `mix-blend-mode: overlay`.
  - Radial **glow** top-center: `radial-gradient(circle, rgba(17,96,60,.5), transparent 62%)`, 760×760px, centered, above the noise.
- **Eyebrow:** mono 12px, letter-spacing .18em, uppercase, `--gold`, with a 22px gold rule on each side (centered).
- **H1:** Spectral 700, `clamp(40px,5.6vw,66px)`, white, letter-spacing −0.025em. Two lines; second line is `.accent` → Spectral italic 600, color `--gold`. Copy: "Precios honestos. / Sin letra pequeña."
- **Sub:** Hanken, `clamp(17px,1.5vw,20px)`, `--on-dark-muted`, max-width 560px centered. Copy: "Elige el plan que crece contigo. Sin costos de instalación, sin permanencia y sin sorpresas al final del mes."
- **Billing toggle** (`BillingToggle`): row, gap 14px, centered, 40px below sub.
  - Two labels "Mensual" / "Anual −20%". Active label white, inactive `--on-dark-muted`.
  - Switch: 56×30px pill, background `--green`, 1px border `rgba(237,231,215,.2)`. Knob 22×22px `--gold`, `top:3px;left:3px`; annual state translates knob `+26px` (0.35s ease).
  - "−20%" is a `--gold` pill (`--ink` text, mono 11px) inline in the Anual label.

### 3. Plans (`PlanCardList` + `PlanCard`)
- **Purpose:** the three plan cards; primary conversion point.
- **Layout:** section background `--cream`, bottom padding 100px. The grid uses `margin-top:-60px` and `z-index:5` so the cards **overlap up into the dark hero** (signature visual). 3 equal columns, gap 22px, `align-items:start`.
- **Card base:** background `--paper`, 1px `--line` border, radius 24px, padding `34px 30px`. Hover: `translateY(-6px)`, border → `rgba(13,74,47,.4)`, shadow `0 30px 60px -34px rgba(13,74,47,.4)` (0.4s ease).
- **Featured card (Pro):** gold border `--gold`, subtle top gradient `linear-gradient(180deg, rgba(230,178,60,.06), --paper 36%)`, shadow `0 40px 70px -34px rgba(230,178,60,.45)`. Badge `.pop` absolutely centered at `top:-13px`: gold pill, `--ink` text, mono 10.5px uppercase letter-spacing .1em, copy "★ Más popular".
- **Plan name:** Spectral 700, 23px, `--ink`.
- **Description:** Hanken 13.5px, `--text-muted`, `min-height:40px` (keeps cards aligned).
- **Price block** (`.pprice`): baseline flex, gap 5px, **wrap allowed, children `flex:0 0 auto`** (this prevents the big numeral from being shrunk and overlapping the suffix — important).
  - Currency "$": 22px, `--text-muted`, 600, top-aligned (`align-self:flex-start; padding-top:8px`).
  - Value: Spectral 700, **44px**, `--ink`, line-height 1, letter-spacing −0.02em.
  - Suffix "/mes": 15px, `--text-muted`, 500.
- **Billing caption** (`.pbill`): mono 11px, `--text-muted`, `min-height:16px`, `margin-bottom:24px`. Monthly → "COP · Facturación mensual"; Annual → "COP · Facturado anual (−20%)".
- **CTA button:** full-width. Básico/Empresa → ghost (`--green` text/border). Pro → primary (gold). All link to Signup/Login.
- **Feature label** (`.feat-label`): mono 10.5px uppercase, `--text-muted`, 26px above list. Básico: "Incluye"; Pro: "Todo lo de Básico, más"; Empresa: "Todo lo de Pro, más".
- **Feature list:** `<ul>`, gap 13px. Each `<li>`: flex, gap 11px, 14.5px `--text`; leading green check icon (17×17, `--green` stroke). A `.muted` li uses `--text-muted` text and `--line` stroke (not used on this page but available).

**Plan data (exact):**

| Plan | Monthly | Annual (eq/mo) | Description | Features |
|---|---|---|---|---|
| Básico | `$49.000` | `$39.200` | "Para profesionales independientes que empiezan a facturar." | Hasta 50 facturas/mes · 1 empresa · Dashboard completo · Envío automático por email · Soporte por email |
| **Pro** (featured) | `$99.000` | `$79.200` | "Para negocios en crecimiento que facturan todos los días." | Facturas ilimitadas · Hasta 3 empresas · Notas crédito y débito · Reportes y exportación · Soporte por WhatsApp |
| Empresa | `$249.000` | `$199.200` | "Para equipos y desarrolladores que integran facturación." | Empresas y usuarios ilimitados · Acceso completo a la API · Webhooks y entorno sandbox · Gerente de cuenta dedicado · SLA de soporte prioritario |

> Annual price = monthly × 0.8 (20% off). In the prototype both values are precomputed strings (`data-m`, `data-a`). In production, store the monthly number and derive annual in `useBilling`/`formatCop`, or store both as typed fields.

### 4. Compare Table (`CompareTable`)
- **Purpose:** full feature matrix across the three plans.
- **Layout:** section `--paper`, `padding:100px 0`. Centered section header (eyebrow "Comparación", H2 "Todos los detalles, lado a lado", sub paragraph). Table `width:100%; border-collapse:collapse`. On ≤980px wrap in a horizontal scroll container (`overflow-x:auto`) and set table `min-width:680px`.
- **Header row:** first column blank (38% width, left aligned). Three plan columns centered: plan name (Spectral 21px) + price caption (mono 12px `--text-muted`). The Pro column has class `.hl`: top gradient `linear-gradient(180deg, rgba(230,178,60,.12), transparent)`, radius 14px top, name color `--green`. **Header prices also react to the toggle** (`data-cm`/`data-ca`).
- **Group rows** (`.grouprow`): mono 11px uppercase letter-spacing .1em, `--green`, `padding:26px 20px 12px`, 2px `--line` bottom border. Groups: "Facturación", "Empresas y usuarios", "Reportes e integraciones", "Soporte".
- **Body cells:** 15px, centered; first column left-aligned `--text` 500. Hover row → `--cream` (Pro cell → `rgba(230,178,60,.09)`). Pro column cells get `.hl` tint `rgba(230,178,60,.05)`.
- **Cell value types:** check (green circle 22px `rgba(13,74,47,.1)` bg + `--green` check), dash ("—" in `--line`), or text (`.txt` mono 12.5px `--text`).
- **Footer row:** plan CTA buttons (Básico ghost, Pro primary, Empresa ghost), Pro cell rounded bottom `.hl`.

**Feature matrix (exact):**

| Group | Feature | Básico | Pro | Empresa |
|---|---|---|---|---|
| Facturación | Facturas por mes | 50 | Ilimitadas | Ilimitadas |
| | XML UBL 2.1 firmado | ✓ | ✓ | ✓ |
| | Envío automático por email | ✓ | ✓ | ✓ |
| | Notas crédito y débito | — | ✓ | ✓ |
| Empresas y usuarios | Empresas (NIT) | 1 | 3 | Ilimitadas |
| | Usuarios del equipo | 1 | 5 | Ilimitados |
| | Roles y permisos | — | ✓ | ✓ |
| Reportes e integraciones | Reportes y exportación | — | ✓ | ✓ |
| | API REST y webhooks | — | — | ✓ |
| | Entorno sandbox | — | — | ✓ |
| Soporte | Canal de soporte | Email | WhatsApp | Dedicado |
| | Tiempo de respuesta | < 24 h | < 2 h | SLA prioritario |

### 5. Pricing FAQ (`PricingFaq` + `FaqItem`)
- **Purpose:** address billing objections.
- **Layout:** section `--cream`, `padding:100px 0`. Two columns `0.8fr 1.2fr`, gap 56px (stacks to 1 column ≤980px). Left: left-aligned section header (eyebrow "Sobre los precios", H2 "Preguntas de facturación", sub with WhatsApp note). Right: accordion list.
- **Accordion item:** top/bottom hairline `--line`. Question button: full width, flex space-between, Hanken 600 18px `--ink`, `padding:24px 4px`. Trailing **±icon**: 26px circle, 1.5px `--green` border, a horizontal + vertical bar (`--green`). Open state: circle fills `--green`, bars turn `--gold`, vertical bar collapses (`scaleY(0)`) → becomes a minus. Answer: `max-height` 0 → `scrollHeight` transition (0.45s ease); text `--text-muted` 15.5px, `padding:0 4px 26px`, max-width 92%.
- **Behavior:** single-open accordion (opening one closes others).

**FAQ content (exact):**
1. **¿El precio incluye IVA?** — "Los precios mostrados son antes de IVA. Al momento del pago verás el valor total con el IVA correspondiente, y recibes tu propia factura electrónica de Emite por la suscripción."
2. **¿Puedo cambiar de plan después?** — "Sí, en cualquier momento. Al subir de plan se aplica el valor prorrateado de inmediato; al bajar, el cambio toma efecto en tu siguiente ciclo de facturación. Tus documentos y datos se conservan siempre."
3. **¿Qué pasa si supero el límite de facturas?** — "En el plan Básico te avisamos cuando te acercas a las 50 facturas del mes. Si necesitas más, puedes pasar al plan Pro con facturas ilimitadas sin perder nada de tu información."
4. **¿El descuento anual cómo funciona?** — "Al elegir facturación anual obtienes un 20% de descuento sobre el precio mensual: pagas una sola vez al año el equivalente a 12 meses con el descuento aplicado. Es la opción más económica."
5. **¿Hay permanencia o cláusulas ocultas?** — "Ninguna. No firmas contratos de permanencia ni pagas penalidades por cancelar. Empiezas con 14 días gratis sin tarjeta de crédito y decides cuando quieras."
6. **¿Qué medios de pago aceptan?** — "Aceptamos tarjetas de crédito y débito, PSE y transferencia bancaria. En el plan Empresa también ofrecemos facturación corporativa con pago a 30 días."

### 6. Final CTA (`FinalCta`)
- **Purpose:** closing conversion band.
- **Layout:** section background `--green`, white text, centered, `padding:100px 0`, grain overlay (`opacity:.06`). Inner max-width 720px.
- **H2:** Spectral 700, `clamp(34px,4.6vw,56px)`, white. "Empieza gratis. / Decide cuando estés listo." — `.accent` ("cuando estés listo") is Spectral italic, `--gold-soft`.
- **Sub:** 18px, `rgba(255,255,255,.78)`. "14 días con todas las funciones del plan Pro. Sin tarjeta de crédito."
- **Button:** primary gold, larger (`padding:17px 34px; 16px`). "Crear cuenta gratis" → Signup/Login.
- **Note:** mono 12px `rgba(255,255,255,.62)`. "Sin tarjeta de crédito · Cancela cuando quieras".

### 7. Site Footer (shared)
- Dark `--ink`, `padding:72px 0 36px`. 4-column grid `1.4fr 1fr 1fr 1fr` (→ 2 col ≤980px, 1 col ≤420px). Brand blurb + 3 link groups (Producto / Empresa / Legal). Bottom row: "Hecho en Colombia 🇨🇴 · Bogotá", social icons (X, LinkedIn, Instagram — inline SVG, fill `--on-dark-muted`, hover `--gold`), copyright "© 2026 Emite SAS…".

---

## Interactions & Behavior

- **Billing toggle (core interaction):** clicking the switch flips `'monthly' | 'annual'`. On change, update **(a)** every plan card price value, **(b)** every plan card billing caption, **(c)** the three compare-table header price captions, **(d)** the active/inactive styling of the two labels and the knob position. Drive all of this from one `billing` state — do not duplicate the toggle logic per component. The prototype mutates `textContent`; in React, derive displayed price from `billing` + plan data.
- **Nav scroll state:** add/remove `.solid` on the nav at `scrollY > 30`. Use a passive scroll listener; clean it up on unmount.
- **Mobile menu:** burger toggles the slide-down panel; selecting any link closes it.
- **FAQ accordion:** single-open; animate height via `max-height` (measure content height) or a layout animation. Respect `prefers-reduced-motion`.
- **Reveal-on-scroll:** sections fade+rise in (`opacity 0→1`, `translateY(26px)→0`, 0.8s ease) via IntersectionObserver, staggered 90ms between siblings (`threshold 0.12`, `rootMargin 0 0 -40px 0`). **Must degrade gracefully:** if reduced-motion is set or JS/observer unavailable, content is visible (base state should not be permanently `opacity:0`). Hero items render visible immediately (no wait for observer).
- **Navigation targets (to wire to real routes):** Logo → Landing; "Características" → Landing#features; "Cómo funciona" → Landing#steps; "FAQ" (nav) → Landing#faq; "Precios" → this page; "Iniciar sesión" → Login; every "Empezar gratis" / "Crear cuenta gratis" / "Elegir <plan>" / "Hablar con ventas" → Signup (optionally carry `?plan=basico|pro|empresa` + `?billing=monthly|annual`). "Administrar plan" elsewhere also points here.

## State Management
- `billing: 'monthly' | 'annual'` — owned by `useBilling`, consumed by plan cards + compare header. Persist to URL query (`?billing=`) so the choice survives reload/share; optionally localStorage.
- `openFaqId: string | null` — single-open accordion state in `PricingFaq`.
- `navSolid: boolean`, `mobileMenuOpen: boolean` — in `SiteNav`.
- **Data:** `usePlans()` returns `{ plans, featureMatrix, loading, error }`. Even though values are static today, model them as typed data from `pricing.api.ts` so they can later come from a billing service. Provide explicit **loading / empty / error** UI (skeleton cards, "no se pudieron cargar los planes" error with retry).

## Data, API & Types
- Centralize fetching in `shared/lib/api.ts` (base URL from env — **never hardcode prod URLs in components**, auth headers, error normalization). `pricing.api.ts` calls through it.
- **Typed boundaries** (`pricing.types.ts`):
  ```ts
  type BillingCycle = 'monthly' | 'annual';
  interface Plan {
    id: 'basico' | 'pro' | 'empresa';
    name: string;
    description: string;
    priceMonthly: number;   // COP, e.g. 49000
    featured?: boolean;
    ctaLabel: string;       // "Empezar gratis" | "Hablar con ventas"
    ctaVariant: 'primary' | 'ghost';
    featureLabel: string;   // "Incluye" | "Todo lo de Básico, más" ...
    features: string[];
  }
  type FeatureValue = boolean | string;   // ✓/— or text like "Ilimitadas"
  interface FeatureRow { group: string; label: string; values: Record<Plan['id'], FeatureValue>; }
  ```
- Validate at runtime only if the data becomes untrusted (remote). `annualPrice = Math.round(priceMonthly * 0.8)`.

## Styling — Design Tokens
Put these in `shared/styles/tokens.css` (or the Tailwind theme) as the single source of truth.

**Colors**
```
--ink:           #0A1C13   /* hero/footer/nav-solid base */
--ink-2:         #0D2419   /* mobile menu panel */
--green:         #0D4A2F   /* primary brand, checks, ghost text */
--green-600:     #11603C   /* green button hover, hero glow */
--gold:          #E6B23C   /* accent: CTAs, badges, dot, knob */
--gold-soft:     #F0CB73   /* accent on dark (final CTA italic) */
--cream:         #F6F1E6   /* plans + FAQ section bg */
--paper:         #FBF8F0   /* page bg, cards, compare section */
--paper-2:       #F1EADB   /* (muted fills) */
--line:          #E3DBC8   /* borders, dashes */
--line-soft:     #EDE6D6   /* inner hairlines */
--text:          #1A2620   /* body text */
--text-muted:    #5C6B62   /* secondary text */
--on-dark:       #EDE7D7   /* text on ink */
--on-dark-muted: #9DB0A4   /* secondary on ink */
```

**Typography** — load via Google Fonts (or self-host): Spectral, Hanken Grotesk, IBM Plex Mono.
```
--font-display: 'Spectral', Georgia, serif;        /* headings, plan names, prices */
--font-sans:    'Hanken Grotesk', system-ui, ...;  /* body, buttons, nav, features */
--font-mono:    'IBM Plex Mono', ui-monospace, ...;/* eyebrows, captions, prices/COP, table text, badges */
```
Type scale used: H1 clamp(40,5.6vw,66) / 700; section H2 clamp(30,3.6vw,46) / 700; plan name 23 / 700; price value 44 / 700; body 14.5–18; eyebrow/caption/mono 10.5–12. Display letter-spacing −0.01 to −0.025em.

**Spacing / radius / motion**
```
content max-width: 1200px; gutter: 28px (20px ≤760px)
section vertical padding: 100px (80px on mobile where noted)
card radius: 24px;  pill/button radius: 999px;  small chips: 8–14px
card padding: 34px 30px
standard ease: cubic-bezier(0.22, 1, 0.36, 1)
reveal: 0.8s; hover lifts: 0.25–0.4s; toggle knob: 0.35s; accordion: 0.45s
hover lift: translateY(-2px) buttons, translateY(-6px) cards
```

**Buttons** (`shared/components/Button.tsx`, map `.btn` variants):
- `primary`: bg `--gold`, text `#2B1E04`, shadow `0 8px 24px -10px rgba(230,178,60,.7)`; hover `translateY(-2px)` + stronger shadow.
- `ghost`: transparent, `--green` text, `rgba(13,74,47,.3)` border; hover bg `rgba(13,74,47,.05)`, border `--green`.
- `ghostDark`: transparent, `--on-dark` text, `rgba(237,231,215,.28)` border; hover border `--gold`, text white.
- `green`: bg `--green`, white; hover `--green-600`.
- All: inline-flex, gap 9px, weight 600, 15px, `padding:14px 24px`, radius 999px.

**Grain texture** (hero + final CTA): inline SVG data-URI, `feTurbulence type=fractalNoise baseFrequency=0.85 numOctaves=2`, low opacity (.045–.06), `mix-blend-mode: overlay`. Keep as a reusable `<GrainOverlay/>` or a CSS utility.

## Styling — implementation notes
- Use **flex/grid + tokens**; avoid fixed pixel widths that break small phones or large accessibility text. The price block specifically must keep `flex:0 0 auto` + `flex-wrap:wrap` on its children so a long value never collapses under the suffix.
- **Dark mode:** not in scope here (page is intentionally light with a dark hero). If the app has a dark theme, derive these as the page's fixed marketing palette rather than theme-reactive tokens, OR map tokens through the theme and verify contrast.

## Performance
- Code-split the route; the compare table is the heaviest static block — fine inline, but lazy-load anything chart-like if added later.
- Fonts: preconnect + `display: swap` (already in the reference). Subset to the weights used (Spectral 400/600/700, Hanken 400/500/600/700, Plex Mono 400/500).
- No long lists here, so virtualization is N/A. Don't block the main thread on navigation.

## Accessibility & quality
- Real semantics: nav is `<nav>`, plan CTAs and FAQ toggles are real `<button>`/`<a>`. FAQ buttons need `aria-expanded` + `aria-controls`; answer region `role="region"` labelled by the question. Billing toggle should be a labelled `role="switch"` (or a radio group of Mensual/Anual) — it's keyboard operable and announces state.
- Heading order: one `<h1>` (hero), section `<h2>`s, plan names can be `<h3>`. Don't skip levels.
- Compare table: use real `<table>` with `<thead>/<th scope>`; the horizontal-scroll wrapper needs `tabindex=0` + an accessible label so keyboard users can scroll it.
- Respect `prefers-reduced-motion`: disable reveal/stagger, knob/accordion transitions become instant. Never leave content stuck at `opacity:0` when motion is off.
- Touch: don't rely on hover — card/row hover states are enhancements; all info is visible without hover, and tap targets ≥44px.

## What to avoid (per project rules)
- Don't ship the single HTML file or inline all CSS in one component — split per the feature structure.
- Don't hardcode the API base URL or plan data across components; centralize in `lib/api.ts` + `pricing.api.ts`.
- Don't duplicate the toggle logic in `PlanCard` and `CompareTable`; share one `billing` state.
- Don't assume hover exists on touch devices.

## Assets
- **No raster/image assets.** Logo is text + a CSS dot. All icons (checks, dash, ± , social) are inline SVG — move them to `shared/components/Icon/`. The grain is a generated SVG data-URI (no file).
- **Fonts:** Spectral, Hanken Grotesk, IBM Plex Mono (Google Fonts). Self-host for production if preferred.
- Flag emoji 🇨🇴 and ★ are literal characters in copy.

## Files
- `reference/Emite - Precios.html` — the complete hi-fi prototype (structure, exact CSS, and the vanilla-JS behaviors for toggle / nav / accordion / reveal). Read it alongside this README; every value above is lifted from it.
