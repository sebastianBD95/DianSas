# Handoff: Dashboard / App (`dashboard` + `invoices`/`products`/`clients` features)

> Read with `../design_handoff_pricing/README.md` for the **shared design tokens, `Button` variants, grain overlay, and global architecture rules**. This file covers the authenticated app shell and its views.

## Overview
The authenticated **app** for **Emite**. A fixed left sidebar (company switcher + nav + plan card + user) and a main area with a sticky topbar (search, notifications, "Nueva factura") and switchable views: **Resumen** (KPIs + bar chart + recent lists + recent-invoices table), **Facturas** (filterable table), **Clientes** (cards), **Productos** (cards + "Nuevo producto" modal), **Plantilla** (branded invoice preview), and placeholder views for **Reportes / API & Webhooks / Ajustes**. Includes a **"Nueva factura" modal** (product-dropdown line items, live IVA totals, emit→toast), a **row-actions menu** with **"Descargar PDF"** (opens a print-ready branded invoice), and a **toast**. Spanish (`lang="es"`), COP currency.

## About the Design Files
`reference/Emite - Dashboard.html` is a **hi-fi HTML/CSS/JS prototype** — not production code. All data is hardcoded sample data; view-switching is in-page (no router). Recreate in the target stack with real routing + a data layer. Lift exact values from the reference + this README.

## Fidelity
**High-fidelity.** Layout, type, color, spacing, and interactions are final. Replace with real implementations: all sample data (invoices, clients, products, KPIs, chart), the in-page view switch (→ real routes), the PDF generation (currently a `window.open` + `document.write` of an HTML invoice → server-rendered or client PDF), and the fake "emit" toast (→ real API call).

---

## Target Architecture
This is the app shell plus several **vertical slices**. The shell lives in a `dashboard` feature; each domain (invoices, clients, products) is its own slice. Invoices already exceeds ~10 files → sub-divided.

```
src/features/
  dashboard/                 # the authenticated shell
    components/
      AppShell.tsx           # grid: <Sidebar/> + <MainArea/>
      Sidebar.tsx            # company switcher + nav + plan card + user
      CompanySwitcher.tsx
      Topbar.tsx             # burger + page title + search + actions
      KpiCard.tsx            # reused by overview
    hooks/
      useActiveView.ts       # maps route -> page title; mobile sidebar open state
    dashboard.layout.tsx     # THIN shell; renders nested route outlet
  overview/                  # "Resumen"
    components/
      KpiGrid.tsx
      BillingChart.tsx       # stacked monthly bar chart (cobrado/pendiente)
      RecentClients.tsx
      RecentInvoicesTable.tsx
    hooks/ useOverviewData.ts
    overview.page.tsx
  invoices/                  # > 10 files -> sub-divided
    api/ invoices.api.ts
    components/
      InvoiceTable.tsx
      InvoiceRow.tsx
      StatusPill.tsx         # ok | pend | rej
      FilterChips.tsx        # Todas/Aceptadas/Pendientes/Rechazadas
      RowActionsMenu.tsx     # ⋯ menu: Descargar PDF / Ver detalle / Reenviar / Copiar CUFE
      NewInvoiceModal.tsx    # modal w/ product-dropdown line items + live totals
      LineItemRow.tsx
      InvoiceTemplate.tsx    # "Plantilla" preview + the print/PDF document
    hooks/
      useInvoiceFilter.ts
      useInvoiceDraft.ts     # line items, IVA totals, emit
    utils/
      invoicePdf.ts          # build print-ready invoice document
      cufe.ts                # deterministic CUFE for sample/preview
    types/ invoice.types.ts
    invoices.page.tsx        # Facturas list
    template.page.tsx        # Plantilla
  products/
    components/ ProductGrid.tsx, ProductCard.tsx, NewProductModal.tsx
    hooks/ useProductForm.ts
    api/ products.api.ts
    types/ product.types.ts
    products.page.tsx
  clients/
    components/ ClientGrid.tsx, ClientCard.tsx
    api/ clients.api.ts
    types/ client.types.ts
    clients.page.tsx
```

- **Cross-feature imports (explicit):** the New-Invoice modal's line-item dropdown reads the **products** catalog → import `Product`/`useProducts` from `features/products`. The overview's recent-invoices table reuses **invoices** `InvoiceRow`/`StatusPill`. The template/PDF lives in `invoices` and is opened from both the row menu and the Plantilla page. `Sidebar`, `Topbar`, `KpiCard`, `Toast`, `Modal` primitives that 3+ features use → promote to `src/shared`.
- **Toast + Modal** are app-wide → `src/shared/components/Toast.tsx` + a `useToast()` provider, and a generic `Modal.tsx` (overlay + focus trap). NewInvoiceModal/NewProductModal compose `Modal`.
- **Routing:** the in-page `data-view` switch becomes nested routes under the dashboard layout: `/app` (Resumen), `/app/facturas`, `/app/clientes`, `/app/productos`, `/app/plantilla`, `/app/reportes`, `/app/api`, `/app/ajustes`. `useActiveView` maps the active route → the topbar title.
- **Client boundaries:** almost everything here is interactive (tables, filters, modals, menu, chart animation, sidebar) → these are client components. Keep data fetching in hooks/api; keep page files thin.

---

## App Shell

### Sidebar (`Sidebar`) — fixed, 256px
- **Surface:** `--ink`, `--on-dark` text, `position:fixed`, full height, `padding:22px 16px`, flex column. On ≤860px it slides off-canvas (`translateX(-100%)`, `.open` to show) with a scrim behind it; a burger in the topbar opens it.
- **Logo:** "Emite" + gold dot.
- **Company switcher (`CompanySwitcher`):** card with a 34px green avatar "CA", name "Café del Andén S.A.S", mono "NIT 901.455.302-1", chevron. Opens an org picker (stub).
- **Nav groups:** label "Principal" → items **Resumen** (active by default), **Facturas** (badge "8"), **Clientes**, **Productos**, **Reportes**, **Plantilla**. Label "Cuenta" → **API & Webhooks**, **Ajustes**. Item: 18px icon (currentColor stroke) + label; hover bg `rgba(237,231,215,.05)`; **active** = `--green` bg, white text, **gold-stroke icon**. Badge = mono pill `rgba(230,178,60,.16)`/`--gold-soft`.
- **Plan card (bottom):** gold-tinted card "Plan Pro · 2 de 3 empresas" / "Facturas ilimitadas y soporte por WhatsApp." / link "Administrar plan" → Pricing route.
- **User row:** gold avatar "VR", "Valentina Ríos", "valentina@cafedelanden.co", logout icon → Login route.

### Topbar (`Topbar`) — sticky, 70px
- Sticky, `rgba(251,248,240,.85)` + `backdrop-filter: blur(12px)`, bottom border `--line`, `padding:16px 32px`, flex.
- **Burger** (≤860px only) → opens sidebar. **Page title** (Spectral 22px) reflects the active view.
- **Search:** input with leading magnifier, placeholder "Buscar factura, cliente o NIT…", max-width 360px (hidden ≤860px). Focus → green ring.
- **Right:** notifications icon-button (40px, white, 1px `--line`) with a gold dot; primary gold **"Nueva factura"** button (plus icon) → opens NewInvoiceModal. On ≤560px the button label hides (icon only).

---

## Views

### Resumen (`overview.page`)
1. **Greeting:** H1 Spectral 30px "Hola, Valentina 👋"; sub "Esto es lo que pasó con Café del Andén en junio."
2. **KPI grid (`KpiGrid` + `KpiCard`)** — 4 cards (2-col ≤1080px, 1-col ≤560px). Card: `--paper`, 1px `--line`, radius 16px, padding `20px 22px`. Mono uppercase label, 34px rounded icon tile (green or amber accent variant), Spectral 30px value (**count-up on mount**, `es-CO` formatting), sub line with a colored trend.
   - **Facturado · mes** `$18.450.000` (count up), trend "▲ 12,4% vs. mayo" (green)
   - **Facturas emitidas** `142`, "▲ 9 esta semana" (green)
   - **Por cobrar** `$3.240.000` (amber icon), "7 facturas pendientes"
   - **Aceptación DIAN** `99,3%`, "1 rechazo este mes"
3. **Two-column row** (`1.6fr 1fr`, stack ≤1080px):
   - **Billing chart (`BillingChart`):** panel "Facturación 2026" with legend (Cobrado = `--green`, Pendiente = `--gold`). **Stacked vertical bars** for Ene–Jun, two segments each (paid + pending), **animated height on view** (grow from 0, 1s ease). Data (paid/pend heights): Ene 62/10, Feb 70/14, Mar 58/8, Abr 82/16, May 76/20, Jun 90/24.
   - **Recent clients (`RecentClients`):** panel "Últimos clientes", 5 rows: avatar + name + "hace…/FE-…" + amount. (Café del Andén $1.011.500; Distribuidora Íntegra $2.380.000; Panadería Maíz $465.000; Textiles Sabana $5.120.000; Gráficas Valle $880.000.)
4. **Recent invoices** panel "Facturas recientes" + ghost "Ver todas" (→ Facturas). Renders the first 5 invoices via the shared `InvoiceRow`.

### Facturas (`invoices.page`)
- **Toolbar:** **filter chips (`FilterChips`)** — Todas (8), Aceptadas (5), Pendientes (2), Rechazadas (1); active chip = `--ink` bg, `--on-dark` text, gold count. Right: ghost "Filtrar" + ghost "Exportar".
- **Table (`InvoiceTable`/`InvoiceRow`):** columns Documento / Cliente / Fecha / Estado / Valor (right) / ⋯. Header = `--cream`, mono uppercase. Row hover `--cream`. Cells: mono green ID; client avatar+name+NIT; mono date; **status pill (`StatusPill`)**; mono amount; ⋯ action button. **Empty state** when a filter yields nothing (icon + "No hay facturas en este estado.").
- **Status pills:** `ok` "Aceptada DIAN" (green), `pend` "Pendiente" (amber, **pulsing** LED), `rej` "Rechazada" (red). Tokens: green `#0D4A2F`, amber `#B8862A`, red `#C0492F`, each on a 10–14% tint.

**Sample invoices (8):**
| ID | Cliente | NIT | Fecha | Valor | Estado |
|---|---|---|---|---|---|
| FE-1042 | Café del Andén S.A.S | 901.455.302-1 | 01 jun 2026 | $1.011.500 | ok |
| FE-1041 | Distribuidora Íntegra | 900.221.880-4 | 31 may 2026 | $2.380.000 | ok |
| FE-1040 | Panadería Maíz | 901.770.115-2 | 31 may 2026 | $465.000 | pend |
| FE-1039 | Textiles Sabana S.A.S | 830.099.441-7 | 30 may 2026 | $5.120.000 | ok |
| FE-1038 | Gráficas Valle | 900.654.201-9 | 29 may 2026 | $880.000 | ok |
| FE-1037 | Restaurante La Cosecha | 901.302.776-5 | 28 may 2026 | $1.740.000 | rej |
| FE-1036 | Inversiones Quindío | 900.118.443-2 | 27 may 2026 | $3.960.000 | pend |
| FE-1035 | Ferretería El Tornillo | 901.009.554-8 | 26 may 2026 | $612.000 | ok |

### Clientes (`clients.page`)
3-col card grid (2/1 col responsive). Card: green avatar (initials), name, "NIT … · city", footer with a mono "N facturas" tag + total amount. Sample: Café del Andén (18, $22.400.000), Distribuidora Íntegra (31, $58.900.000), Panadería Maíz (9, $4.100.000), Textiles Sabana (24, $71.200.000), Gráficas Valle (12, $9.800.000), Restaurante La Cosecha (7, $6.300.000).

### Productos (`products.page`)
- **Header bar:** title "Productos y servicios" + "N ítems en tu catálogo" count; right: ghost "Exportar" + primary **"Nuevo producto"** (→ NewProductModal).
- **Card grid** (3/2/1 col): green avatar (initials), name, "Código …", footer mono IVA tag + price. Sample: Plan de hosting mensual (SRV-001, $210.000, IVA 19%), Diseño de identidad (SRV-014, $640.000, 19%), Consultoría por hora (SRV-022, $120.000, 19%), Mantenimiento web (SRV-008, $350.000, 19%), Café en grano · kg (PRD-101, $38.000, IVA 5%), Suscripción anual (SRV-030, $2.100.000, 19%).
- **New Product modal (`NewProductModal` / `useProductForm`):** fields name, código interno, tipo (Servicio/Producto), valor unitario, IVA (19%/5%/Exento). **Live preview** of price + IVA + total. Validation: name required, value > 0. On save: prepend to the catalog (animated card), fire success toast "Producto agregado al catálogo". Auto-generate código (SRV-/PRD- + index) if blank; avatar = initials.

### Plantilla (`template.page` / `InvoiceTemplate`)
- **Header:** eyebrow "Plantilla de factura", H2 "Así la recibe tu cliente", sub. Actions: ghost **"Descargar PDF"** (→ `invoicePdf`) + primary "Nueva factura".
- **Stage:** dark `--ink` rounded stage holding a cream **invoice sheet** (max-width 660px): dark header (Emite logo + emitter "Café del Andén S.A.S / NIT 901.455.302-1 / Régimen común" + doc "Factura electrónica de venta FE-1042" + status "Aceptada DIAN"); meta grid (Facturar a "Distribuidora Íntegra Ltda", NIT, email; Fecha 01 jun 2026; Vence 15 jun 2026 · Transferencia); line-items table (Plan de hosting $210.000 ×1; Diseño de identidad $640.000 ×1); totals Subtotal $850.000 / IVA 19% $161.500 / **Total $1.011.500**; CUFE block + "Resolución DIAN 18764 del 02 ene 2026"; footer "Generado con Emite · emite.co" + pill "Proveedor Tecnológico habilitado DIAN". This same sheet markup is what `invoicePdf` prints.

### Reportes / API & Webhooks / Ajustes
Placeholder views: centered card with a 54px tinted icon tile, H3, and a one-line description. Copy in the reference; build as real pages later.

---

## Key Interactions

### Row actions menu (`RowActionsMenu`)
Clicking the ⋯ button opens a floating menu **positioned at the button** (fixed, flips above if it would overflow the viewport; closes on outside-click, scroll, or Esc). Header shows "FE-#### · Cliente". Items:
- **Descargar PDF** (primary) → `invoicePdf(invoice)` opens a print-ready branded invoice in a new window with a "Guardar como PDF" (→ `window.print()`) button and print CSS. In production, prefer a server-rendered PDF or a client lib; keep the same visual sheet.
- **Ver detalle** → invoice detail (prototype reuses the PDF view).
- **Reenviar al cliente** → toast "Factura reenviada al cliente".
- **Copiar CUFE** → copies the CUFE to clipboard → toast "CUFE copiado".

### New Invoice modal (`NewInvoiceModal` / `useInvoiceDraft`)
- Overlay (`rgba(10,28,19,.55)` + blur), centered sheet (max-width 560px), pop-in animation, body scroll, Esc/outside-click/✕ to close.
- Fields: **Cliente** select, **Forma de pago** select, **Fecha de vencimiento** date.
- **Line items:** each row = a **product dropdown** (populated from the products catalog, label "Name · $price", plus "Otro / personalizado…") + qty + value. Selecting a product **auto-fills its price**; "Otro" clears it for manual entry. "Agregar ítem" adds rows. The catalog stays in sync with products added via NewProductModal (shared source).
- **Live totals:** Subtotal, IVA (19%), Total recompute on any input.
- **Emit:** "Emitir y enviar a DIAN" closes the modal and fires a success toast "Factura aceptada por la DIAN · FE-#### enviada en 1,8 s" (incrementing number). Replace with a real `invoices.api.create()` call + real status handling (pending → accepted/rejected).

### Toast (`Toast` / `useToast`)
Bottom-center, dark pill with a green check icon, title + mono sub; slides up, auto-dismisses (~3–3.6s). Reused by emit, product-add, resend, copy-CUFE.

### Counters & chart
KPI numbers count up on mount; chart bars animate height when the Resumen view is shown. Both **respect `prefers-reduced-motion`** (final state immediately).

---

## Data, API & Types
- Centralize in `src/shared/lib/api.ts` (env base URL, auth header, error normalization). Each slice has its own `*.api.ts`.
- **Typed boundaries** (sketch):
  ```ts
  type InvoiceStatus = 'ok' | 'pend' | 'rej';        // Aceptada | Pendiente | Rechazada
  interface Invoice { id: string; client: string; nit: string; date: string; amount: number; status: InvoiceStatus; }
  interface Product { id: string; name: string; code: string; price: number; tax: 'IVA 19%' | 'IVA 5%' | 'Exento (0%)'; type: 'Servicio' | 'Producto'; }
  interface Client  { id: string; name: string; nit: string; city: string; invoiceCount: number; total: number; }
  interface InvoiceDraft { clientId: string; payment: string; dueDate: string; items: { productId?: string; description: string; qty: number; price: number }[]; }
  ```
- **Every async view needs loading / empty / error states** — skeletons for KPIs/tables/cards; explicit empty states (the Facturas empty state already exists); offline-friendly messaging on mobile.
- IVA: 19% default; products can be 19/5/0. Totals: `iva = round(subtotal * rate)`.
- **CUFE** in `cufe.ts` is a deterministic hash for sample/preview only — real CUFE comes from the DIAN response.
- If realtime invoice-status updates are added (DIAN async acceptance), use a WebSocket with **reconnect backoff, auth-expiry handling, and dedupe by message id** (don't double-apply on reconnect).

## State
- **Active view** = route (no global state). `useActiveView` derives the topbar title.
- **Sidebar open** (mobile), **search query** — in shell.
- **Invoice filter** (`useInvoiceFilter`), **invoice draft** (`useInvoiceDraft`: items + totals), **product form** (`useProductForm`) — local to their features.
- **Row-menu open + target invoice**, **modal open** flags — local; menu position computed from the trigger rect.
- **Toast** — global via `useToast()` provider.
- **Catalog** (products) is shared between Productos view and the invoice line-item dropdown → single source (store/query cache), not duplicated.

## Styling & tokens
Shared tokens/buttons/grain in the pricing README. Dashboard-specific:
- App background `--paper-2`; panels/cards on `--paper`; sidebar/topbar/stage on `--ink`; section accents amber `#B8862A` / red `#C0492F` for status + KPI variants.
- Panel/card radius 16px; modal radius 20px; chips/pills 999px.
- Sidebar width token `--sidebar-w: 256px`; collapses off-canvas ≤860px.
- Status colors are semantic tokens — define `--status-ok/-pend/-rej` rather than reusing brand green only.

## Performance
- **Code-split** each route/panel; lazy-load the **chart** and the **PDF/print** path (heavy, rarely needed on first paint).
- **Virtualize** the invoices table if it grows long (sample is 8; real data may be thousands).
- Don't block the main thread on view navigation; defer the count-up/chart animation to idle/visible.
- Images: none here, but product/company avatars are initials (no network).

## Accessibility
- Sidebar nav = real `<nav>` with a list; active item gets `aria-current="page"`. Off-canvas drawer traps focus when open and restores it on close; scrim is click-to-close.
- Tables: real `<table>` + `<th scope>`; status pills need a text label (not color only). The ⋯ button needs `aria-haspopup="menu"`/`aria-expanded`; the menu is a `role="menu"` with `menuitem`s, arrow-key navigable, Esc closes, focus returns to the trigger.
- Modals: `role="dialog"` `aria-modal`, labelled by the title, focus trap, Esc + outside-click close, focus the first field on open.
- Toast: `role="status"` / `aria-live="polite"`.
- KPI counters: real final value in the DOM for SR; animation visual only; respect reduced-motion.
- Don't use `scrollIntoView` that disrupts layout — use container-scoped scrolling.

## What to avoid
- Don't ship the single HTML file; split into the shell + slices above.
- Don't duplicate the product catalog between Productos and the invoice modal — one source.
- Don't scatter `fetch`/base URLs across components; one shared api layer.
- Don't assume hover on touch (row/card hovers are enhancements; ⋯ menu must be tap-reachable).
- Don't re-implement Toast/Modal per feature — use the shared primitives.

## Assets
- **No image files.** Logo = text + CSS dot; all icons (nav, status, chart legend, menu, modal, social) inline SVG → `shared/components/Icon/`; avatars are initials; chart is CSS bars; PDF/template sheet is HTML/CSS.
- Fonts: Spectral (display/amounts/headings), Hanken Grotesk (UI/body), IBM Plex Mono (labels/IDs/CUFE/dates). Literal glyphs: 👋, ▲, ⋯, ★, 🇨🇴.

## Files
- `reference/Emite - Dashboard.html` — full prototype with exact CSS and the vanilla-JS for view-switch, counters, chart animation, filters, the New-Invoice modal (product dropdown + live totals), the New-Product modal, the row-actions menu, the PDF/print document, and toasts. Read alongside this README.
