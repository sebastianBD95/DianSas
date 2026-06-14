# Handoff: Login / Sign-in Page (`auth` feature)

> Read with `../design_handoff_pricing/README.md` for the **shared design tokens, `Button` variants, grain overlay, and global architecture rules**. This file covers only the Login page.

## Overview
The **sign-in page** for **Emite**. A split-screen layout: a dark brand panel on the left (logo, headline, a mini "Aceptada DIAN" invoice chip, trust footer) and the sign-in form on the right (Google OAuth, email + password with show/hide and validation, "mantener sesión", forgot-password). On successful submit it navigates to the dashboard. Spanish (`lang="es"`).

## About the Design Files
`reference/Emite - Login.html` is a **hi-fi HTML/CSS/JS prototype** — not production code. Recreate it in the target codebase's stack/auth layer. Lift exact values from the reference + this README.

## Fidelity
**High-fidelity.** Layout, type, color, spacing, validation behavior, and copy are final. Fakes to replace: the submit currently `setTimeout`s then redirects with no real auth — wire to the real auth API; the Google button is non-functional — wire to OAuth.

---

## Target Architecture (this feature)
Login is part of an **`auth` vertical slice**. It's small now (likely < 10 files including Signup/Forgot later), so a flat feature folder is fine until it grows:

```
src/features/auth/
  api/
    auth.api.ts          # login(), oauthStart('google'); via shared lib/api, error-normalized
  components/
    AuthSplitLayout.tsx  # the two-column shell (brand panel + form slot) — reused by Signup/Forgot
    BrandPanel.tsx       # left dark panel (logo, headline, invoice chip, trust footer)
    LoginForm.tsx        # the form (controlled inputs + validation + submit state)
    PasswordInput.tsx    # input with show/hide toggle
    OAuthButtons.tsx     # "Continuar con Google"
  hooks/
    useLoginForm.ts      # controlled state, validation, submit/loading/error
  types/
    auth.types.ts        # Credentials, AuthResult, AuthError DTOs
  login.page.tsx         # THIN: <AuthSplitLayout><BrandPanel/><LoginForm/></AuthSplitLayout>
```

- **Cross-feature:** `Button`, tokens, the Emite logo mark, and the Google icon come from `src/shared`. The success redirect target is the Dashboard feature's route — import that route constant, don't hardcode the filename.
- **Client boundary:** the whole form is interactive → `LoginForm`/`PasswordInput` are `'use client'`. `BrandPanel` is static (server-rendered).
- **Reuse:** `AuthSplitLayout` + `BrandPanel` should be shared by the future Signup and Forgot-password pages — build them generic (panel headline/sub/CTA via props).

---

## Layout

**Split screen:** CSS grid `1.05fr 1fr`, full `min-height:100vh`. Left = brand panel, right = form. **≤880px:** hide the brand panel entirely, form panel becomes full-width and centered; show a small inline logo above the form.

### Left — Brand Panel (`BrandPanel`)
- **Surface:** `--ink` background, `--on-dark` text, `padding:48px 56px`, flex column space-between (logo top / centered message / trust footer bottom).
- **Background:** same grain overlay (`opacity:.05`, overlay blend) + a radial glow bottom-left (`radial-gradient(circle, rgba(17,96,60,.55), transparent 62%)`, 620×620, at `bottom:-25%; left:-10%`).
- **Logo:** "Emite" + gold dot (links to Landing).
- **Center message:** eyebrow (mono, gold, with leading rule) **"Panel de facturación"**; H1 Spectral 700 44px white **"Tu DIAN,"** / line break / **"resuelta."** (second line `.accent`, gold italic 600); sub `--on-dark-muted` 16.5px "Entra a tu panel para emitir, consultar y administrar tus facturas electrónicas. Todo en un solo lugar."
- **Invoice chip** (`.bp-card`): subtle translucent card (`bg rgba(237,231,215,.05)`, 1px `rgba(237,231,215,.12)`, radius 16px). Row: "Factura FE-1042" (Spectral 17px white) + a gold-tinted status pill "Aceptada DIAN" with a gold LED. Big amount Spectral 30px white "$1.011.500". Mono caption "CUFE 8f3a2c91d4e7…b09f · XML UBL 2.1 firmado". Static sample.
- **Trust footer:** mono 11px `--on-dark-muted`, dot-separated: "Habilitado DIAN · 99.7% uptime · Hecho en Colombia".

### Right — Form Panel (`LoginForm`)
- **Surface:** `--paper` page background, content centered, `padding:48px 40px`, form box max-width 380px.
- **Top-right helper** (absolute, `top:36px; right:44px`): "¿No tienes cuenta? **Empezar gratis**" (link → Pricing or Signup; the bold part is `--green`).
- **Heading:** H2 Spectral 700 34px `--ink` "Inicia sesión"; sub `--text-muted` 15.5px "Bienvenido de vuelta. Entra a tu panel de facturación."
- **OAuth (`OAuthButtons`):** full-width white button, 1px `--line`, radius 12px, Hanken 600 14.5px, with the multicolor Google "G" SVG. Label "Continuar con Google". Hover: border `--green`, bg `--cream`.
- **Divider:** centered mono "o con tu correo" with hairlines either side.
- **Email field:** label "Correo electrónico", `type=email`, placeholder "tu@empresa.co", `autocomplete=email`. Error message "Ingresa un correo válido." Input: `padding:13px 15px`, 1px `--line`, radius 12px, white; focus → `--green` border + `0 0 0 3px rgba(13,74,47,.12)` ring; error → red border `#C0492F` + red ring, message shown.
- **Password field (`PasswordInput`):** label "Contraseña", `type=password`, placeholder "••••••••", `autocomplete=current-password`, with a trailing **show/hide eye** button (toggles `type` text/password; when shown, eye turns `--green`). Error "Ingresa tu contraseña."
- **Row between:** left = custom checkbox "Mantener sesión" (checked by default; checked = `--green` box with gold check); right = "¿Olvidaste tu contraseña?" link (`--green` 600 → Forgot route).
- **Submit:** full-width gold button "Entrar al panel →" with a hidden spinner; on submit it shows the spinner (`.loading`) and dims the label, then redirects to the Dashboard. Replace the fake delay with the real `login()` call.
- **Legal:** centered 12px `--text-muted` "Al continuar aceptas los **Términos** y la **Política de privacidad** de Emite SAS." (links `--green`).

---

## Interactions & Behavior (`useLoginForm`)
- **Controlled inputs** for email + password (predictable mobile keyboards + validation).
- **Validation on submit:** email must match a basic email regex; password non-empty. Invalid fields get the `.err`/`.invalid` styles + their message; clearing on input removes the error. Match the prototype's rules but prefer a small schema (e.g. zod) at the boundary.
- **Show/hide password** toggles the input type and the eye color.
- **Submit flow:** disable/spinner state → call `auth.api.login(credentials)` → on success navigate to Dashboard route → on error surface a form-level error (inline, not alert). The prototype's `setTimeout(...location.href=...)` is a stand-in for this.
- **Remember session:** the checkbox should drive token persistence (long-lived vs session) in the real auth layer.
- **Keyboard/submit:** Enter submits; the form is a real `<form>` with `novalidate` (custom messages).

## Data, API & Types
- All requests go through `src/shared/lib/api.ts` (base URL from env, no hardcoded prod URL; normalized errors). `auth.api.ts`:
  ```ts
  interface Credentials { email: string; password: string; remember: boolean; }
  interface AuthResult  { token: string; user: { id: string; name: string; email: string }; }
  interface AuthError   { code: 'invalid_credentials' | 'rate_limited' | 'network'; message: string; }
  function login(c: Credentials): Promise<AuthResult>;
  function oauthStart(provider: 'google'): void;
  ```
- Handle **loading / error** explicitly (invalid credentials, rate-limit, offline). On mobile, show an offline-friendly message if the network is unavailable.

## State
- `email`, `password`, `remember`, `showPassword` — controlled in `useLoginForm`.
- `status: 'idle' | 'submitting' | 'error'` + `error` — drives spinner, disabled state, and the inline error.
- No global store needed beyond the app's auth/session context (set on success).

## Styling & tokens
Shared tokens/buttons/grain are in the pricing README. Login-specific constants used in the reference:
- Focus ring: `0 0 0 3px rgba(13,74,47,.12)`; error color `#C0492F` with ring `rgba(192,73,47,.1)`.
- Field radius 12px (slightly tighter than the 24px marketing cards), inputs on white over `--paper`.
- The brand panel reuses the hero grain + glow recipe at slightly higher opacity (`.05`).

## Performance
- Tiny route — no code-splitting concerns beyond lazy-loading the OAuth SDK only when needed.
- Don't block submit on anything but the auth request; show the spinner immediately.

## Accessibility
- Real `<form>`, `<label for>` tied to each input, real `<button>`s. The eye toggle needs an `aria-label` ("Mostrar/ocultar contraseña") and `aria-pressed`.
- Error messages: associate via `aria-describedby` and set `aria-invalid` on the field; move focus to the first invalid field on failed submit.
- Checkbox is a real control (or a styled native checkbox) with a label.
- Color is not the only error signal — the text message must be present.
- ≤880px: the form is the primary content; ensure tap targets ≥44px and the keyboard doesn't obscure the submit (scroll into view on focus, but never use `scrollIntoView` that breaks layout — use container-aware scrolling).

## What to avoid
- Don't ship the HTML or fake the redirect — wire real auth.
- Don't hardcode the API base URL or the dashboard path in the component.
- Don't rely on hover for the OAuth/eye affordances on touch.
- Don't duplicate the split layout for Signup/Forgot — reuse `AuthSplitLayout` + `BrandPanel`.

## Assets
- **No image files.** Logo = text + CSS dot. Google "G", eye, check icons = inline SVG → `shared/components/Icon/`. Grain = SVG data-URI.
- Fonts: Spectral, Hanken Grotesk, IBM Plex Mono.

## Files
- `reference/Emite - Login.html` — full prototype with exact CSS + the vanilla-JS for validation, show/hide, and submit. Read alongside this README.
