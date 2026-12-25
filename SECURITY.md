# Security

This document describes controls that exist in code today, and
separately lists what is not yet in place. Do not add a control here
until it is implemented and verified; aspirational claims in this
file were an audit finding (2026-12-25, M10).

## Implemented (frontend-verifiable)

- **Sessions:** httpOnly cookie session transport
  (`techstore_session` / `techstore_admin_session`, SameSite=Lax,
  Secure via `COOKIE_SECURE`); JavaScript never holds the session
  token. Legacy localStorage tokens are purged on load.
- **CSRF:** cookie-authenticated mutations send Django's CSRF token
  (double-submit, `X-CSRFToken` header via `src/services/apiConfig.ts`).
- **No demo mode:** there is no localStorage/window-global/env switch
  that enables demo auth, orders or reviews; a regression test guards
  this (`src/lib/compliance.test.ts`).
- **No fake data:** catalogue, prices, shipping costs and order state
  come from the backend API or render as unavailable. Checkout totals
  are computed/validated server-side; the client never sets prices.
- **Admin UI:** separate `/intern` area; admin login supports TOTP
  MFA when the account has it enabled (`totp_enabled`), and scoped
  admin roles are assigned server-side. The frontend alone enforces
  nothing: every admin API endpoint must check permissions itself.
- **GDPR self-service:** account page offers data export
  (`GET /auth/data-export/`), consent revocation (analytics/marketing,
  plus footer cookie-settings reopening the consent banner), and
  account deletion with exact-email confirmation
  (`POST /auth/delete-account/`).
- **Transport/headers (frontend docroot):** `public/.htaccess`
  forces HTTPS, sets HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy` and `Permissions-Policy`. This covers only the
  frontend docroot; the API app must set its own headers.
- **Secrets:** frontend build has no secrets (`VITE_*` is public).
  Backend secrets come from server-only env; never commit API keys,
  DB passwords, payment secrets or SMTP credentials. Any credential
  pasted into chat or committed is burned and must be rotated.
- **Payments:** card data is handled by the payment provider
  (tokenization); the shop never stores PAN/CVV. Payment features
  fail closed until real provider keys + webhook secret are set.
- **CI:** GitHub Actions runs backend tests + `pip-audit` and
  frontend lint/tests/build + `npm audit` on push/PR.

## Not yet in place / owner Gate 0

- Real legal entity and business bank account (`COMPANY_*` env);
  legal pages show an honest "published before sales start" notice
  until then, and legal text still needs owner/legal review.
- Live payment provider keys + webhook secret, SMS provider
  activation (KYA sender approval), and production email sending.
- Mandatory admin MFA for every admin account (TOTP is supported,
  enrollment is an owner/ops step), and a reviewed audit-log
  retention policy.
- Rate limiting, OTP throttling, webhook signature verification,
  upload restrictions and Django transport hardening are backend
  controls: verify them in `backend/` and its tests before claiming
  them here. They are not asserted by this document.
- Dependency lockfile/hashes for Python, and a Django version within
  its support window, are tracked in the backend slice.

## Rules for changes

- Validate all inputs server-side; enforce object-level
  authorization; never trust client-calculated totals.
- Verify webhook signatures and make payment endpoints idempotent
  before enabling live payments.
- Restrict upload MIME types and sizes; store uploads outside the
  source tree.
- Follow GDPR principles: data minimization, purpose limitation,
  consent where required, retention controls, export and deletion.
- Report a suspected vulnerability to the shop operator directly;
  do not test against production with real customer data.
