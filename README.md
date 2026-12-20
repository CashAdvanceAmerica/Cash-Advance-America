# Patriot Finance — patriotfinance.site

Premium, conversion-focused lending website for **Patriot Finance**: cinematic 3D hero, secure multi-step forms, field-level encryption and a complete compliance/legal layer.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Motion · React Three Fiber / drei · Zod · Supabase · Resend · Lucide.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Cinematic 3D hero, loan options, how it works, security, FAQ, contact |
| `/loan-options` | Personal, Business, Auto, Debt Consolidation — uses, requirements, considerations |
| `/apply` | 4-step loan application with review + e-signature |
| `/get-pre-qualified` | 3-step pre-qualification (name, phone, home address, DOB/SSN for soft credit pull) |
| `/bank-authorization` | Bank account + Nacha/Reg E ACH authorization with e-signature |
| `/legal/*` | Privacy (GLBA + CCPA), Terms, Security & Encryption, Lending Disclosures (ECOA, MLA, PATRIOT Act, TILA), E-Sign Consent, FCRA Credit Authorization |

On successful submission every form shows: *"Thank you for submitting! After verification of your details, we will get back to you within the next 24 hours."* with a reference ID, and a confirmation email is sent (no sensitive data in emails).

## Brand assets

- `components/brand/eagle-paths.ts` — the eagle mark as vector path data (used by the SVG logo **and** extruded into the 3D hero).
- `public/brand/logo-horizontal-dark.svg`, `logo-horizontal-light.svg`, `logo-icon.svg`, `favicon.svg`; `app/icon.svg` is the browser favicon.
- `public/brand/patriot-finance-logo-original.webp` — the supplied raster logo (used for Open Graph).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev
```

In **development** without Supabase/encryption keys, forms validate and return a `DEV-…` reference but store nothing. In **production** the API refuses submissions (HTTP 503) until storage *and* encryption are configured — sensitive data is never accepted without somewhere safe to put it.

### Supabase
1. Create a project and run `supabase/migrations/0001_init.sql` (SQL editor or `supabase db push`).
2. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (server-only). RLS is enabled with no public policies.
3. Schedule the retention purge shown at the bottom of the migration.

### Encryption keys
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"   # DATA_ENCRYPTION_KEY
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"   # DATA_HASH_KEY
```
Store them in your host's secret manager. Losing `DATA_ENCRYPTION_KEY` makes stored SSNs/account numbers unrecoverable; rotating it requires re-encrypting.

### Email (Resend)
Verify `patriotfinance.site` in Resend (SPF, DKIM, DMARC), then set `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_INTERNAL_TO`.

## Security architecture

- **Transport:** HSTS (preload), TLS only, `upgrade-insecure-requests`.
- **CSP:** per-request nonce + `strict-dynamic` via `proxy.ts`; `frame-ancestors 'none'`, `object-src 'none'`, `form-action 'self'`.
- **Headers:** `X-Frame-Options`, `nosniff`, strict `Referrer-Policy`, locked-down `Permissions-Policy`, COOP.
- **Field-level encryption:** SSN, DOB, routing & account numbers, IP addresses → AES-256-GCM (`lib/server/crypto.ts`) before insert; HMAC-SHA-256 blind indexes for de-duplication; only last-4 stored in clear.
- **API pipeline** (`lib/server/handler.ts`): same-origin check → rate limit → 16 KB body cap → honeypot → Zod validation (shared with the client) → persist → generic responses. Logs never include payloads.
- **Database:** RLS on, anon/authenticated revoked, service-role used server-side only.
- **Consent evidence:** versioned consent strings, typed-name signature and timestamp stored per submission.
- **Anti-phishing:** site and emails state that we never ask for online-banking credentials or upfront fees. The Bank Authorization form collects routing/account numbers only — never banking logins.

> The in-memory rate limiter works per instance. For serverless/multi-region hosting, back it with Redis (e.g. Upstash) or a Supabase table.

## ⚠️ Pre-launch compliance checklist

This codebase does **not** invent business facts. Before going live:

- [ ] Fill `lib/site.ts`: `legalName`, `address`, `phone`, `nmls`, `stateLicenses`, and set `businessModel` (`"broker"` vs `"lender"`) — this changes disclosures site-wide. A dev-only banner on legal pages lists what's missing.
- [ ] Confirm state lending/broker licensing requirements for every state you serve; restrict the state dropdown if needed.
- [ ] Have qualified counsel review all `/legal/*` pages, consent wording, and the ACH authorization.
- [ ] Confirm the substantiated claims used on the site: soft-inquiry pre-qualification, no application fee, 24-hour follow-up after verification, $500–$100,000 request range. Remove any you cannot support.
- [ ] Do **not** add rates, APRs, payment examples or "guaranteed approval" language without TILA/Reg Z–compliant disclosures.
- [ ] Sign a permissible-purpose agreement with your credit bureau/reseller before pulling credit; send FCRA adverse-action notices.
- [ ] Complete a written information security program (FTC Safeguards Rule): qualified individual, risk assessment, MFA for staff, vendor oversight, incident response, annual report.
- [ ] Consider tokenized bank verification (e.g. Plaid/MX) instead of manually keyed account numbers, and Nacha account-validation requirements for first-use WEB debits.
- [ ] TCPA: keep SMS consent optional (as built) and honour STOP/HELP; register 10DLC for texting.
- [ ] Add analytics only if disclosed in the Privacy Policy and allowed by the CSP.
