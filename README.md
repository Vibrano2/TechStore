# TechStore (TechnikWelt)

German electronics / e-mobility online shop. React 19 + TypeScript
(strict) + Vite frontend in `src/`, Django REST backend in `backend/`.
Market: Germany, EUR, German-first UI with EN/FR/ES chrome. Legal
pages (AGB, Datenschutz, Impressum, Widerruf, Garantie) are German on
purpose: the German text is the legally binding version; other UI
languages show a notice saying so.

Canonical production domain: **technikwelt.shop** (hardcoded in
`index.html`, `public/robots.txt`, `public/sitemap.xml` and
`src/utils/useSEO.ts` — change all four together if the domain ever
moves). The preview host (techstore.gadwaytech.com) is a preview
only: it must stay `noindex` and must never be the canonical.

## Status (honest)

- Preview is live with an **empty catalogue**; payments, SMS OTP,
  email campaigns and the legal entity (`COMPANY_*`) are
  unconfigured and fail closed until the owner supplies real values.
  The shop is **not** ready for real orders until Gate 0 (real legal
  entity + business bank account) and a verified catalogue load.
- There is no demo/mock mode: the storefront catalogue, orders and
  auth come from the backend API only, with honest empty/error
  states. Never add fake products, prices or balances.
- `public/sitemap.xml` lists only real static routes (20). Product
  URLs are deliberately absent because the catalogue is
  backend-driven; generate them from the live catalogue API before
  relying on them for SEO.

## Frontend setup

Requires Node 22 (CI uses 22).

```bash
npm ci
npm run dev        # Vite dev server
npm test           # vitest (src/lib)
npm run lint       # oxlint over src/ + vite.config.ts, extra deny rules
npm run build      # tsc -b (strict) && vite build -> dist/
npm run preview    # serve the production build locally
```

Runtime dependencies (`react`, `react-dom`, `react-router-dom`,
`lucide-react`) are in `dependencies`; build/test tooling
(`vite`, `typescript`, `vitest`, `oxlint`, `tailwindcss`, plus the
heavy `playwright`/`sharp` used only by ad-hoc scripts) is in
`devDependencies`. A production build still needs devDependencies
installed (`npm ci`, not `npm ci --omit=dev`) because Vite/TypeScript
build the bundle.

Frontend env (build time, optional):

| Variable | Meaning |
|---|---|
| `VITE_API_BASE_URL` | API base; defaults to same-origin `/api/v1` |

Never put secrets in `VITE_*` variables: they are baked into the
public bundle.

## Backend setup

Django app in `backend/` (see `backend/requirements.txt`). Locally:

```bash
cd backend
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
DJANGO_DEBUG=True python manage.py migrate
DJANGO_DEBUG=True python manage.py test
DJANGO_DEBUG=True python manage.py runserver
```

Backend env is server-only (`.env`, mode 600, never committed).
Key groups: `DJANGO_DEBUG`, `DJANGO_SECRET_KEY`,
`DJANGO_ALLOWED_HOSTS`/`ALLOWED_HOSTS`, `DB_*` (SQLite default;
MySQL/Postgres via env), `FRONTEND_URL`, `CORS_*`/`CSRF_*`,
`COOKIE_SECURE`, `COMPANY_*` (legal identity + bank details shown to
customers), `FREE_SHIPPING_THRESHOLD` / `STANDARD_SHIPPING_PRICE` /
`EXPRESS_SHIPPING_PRICE` (shipping single source of truth, exposed
via `GET /api/v1/orders/store-config/`), `STRIPE_*` (keys + webhook
secret), `KYA_API_KEY` / `KYA_SENDER_ID` (SMS OTP), `EMAIL_*` /
`RESEND_*` (mail). Unconfigured integrations fail closed with an
honest unavailable state; do not fake them.

## CI

`.github/workflows/ci.yml` on push to `main` and on PRs: backend
(`pip install`, `pip-audit`, Django tests, migration check) and
frontend (`npm ci`, `npm audit`, lint, vitest, build).

## Deploy / preview (cPanel, $0 hosting already owned)

1. Build the frontend: `npm ci && npm run build` → `dist/`
   (includes `public/.htaccess`, `robots.txt`, `sitemap.xml`).
2. Upload `dist/` contents to the frontend docroot. After upload,
   `assets/` must be mode 755 and the files inside it **and
   `index.html`** mode 644, or LiteSpeed serves `index.html` for the
   JS bundle / returns 403. The `.htaccess` SPA fallback never
   applies under `/assets/`, and only content-hashed assets
   (`name-<hash>.js/css/woff2`) get immutable caching.
3. The Django API runs as a separate Passenger app (see
   `backend/passenger_wsgi.py`); its `.htaccess` must be 644 and the
   app dir 755. Check the app status in
   `~/.cl.selector/node-selector.json`-equivalent Python selector
   config and restart via the selector if stopped. Django admin
   static files need `collectstatic` wiring on the server
   (WhiteNoise is a backend decision, not yet in place).
4. Preview first, verify in a real browser (CDN edges differ; a
   cache-poisoned bundle URL needs a renamed bundle, not just a
   purge), and only then touch the live docroot. Account inode quota
   is tight: never copy full `node_modules` to the server.

## Repository notes

- `scripts/` holds ad-hoc audit/screenshot/manual-test scripts from
  earlier catalogue work. Several reference the deleted
  `src/data/mockProducts.ts` (e.g. `generate-sitemap.mjs`,
  `audit_catalogue.js`, `check_categories.js`, `fixPrices.cjs`) and
  no longer run; `fix.cjs` at the root is a one-off import fixer for
  files that no longer exist. They are kept for owner reference, are
  not part of build/CI/lint, and should be deleted by the owner once
  confirmed unneeded — do not run them against production.
- Product images under `src/assets/icons/products/` are managed
  separately; do not regenerate or rename them casually.
- E-mobility products must always show German compliance status on
  the product page; missing data renders "not verified / unknown",
  never a road-legal claim.
