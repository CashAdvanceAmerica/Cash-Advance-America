# Cash Advance America — cashadvanceamerica.site

Premium, conversion-focused lending website for **Cash Advance America**: cinematic 3D hero, secure multi-step forms, field-level encryption and a complete compliance/legal layer.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Motion · React Three Fiber / drei · Zod · Supabase · Resend · Lucide.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Cinematic 3D hero, loan options, how it works, security, FAQ, contact |
| `/loan-options` | Personal, Business, Auto, Debt Consolidation — uses, requirements, considerations |
| `/apply` | **The single form**: about you → home → loan & income → bank account (live routing lookup) → review & e-sign with FCRA, ACH (Nacha/Reg E), E-Sign and Terms consents. One submission runs the **soft credit score check** and **bank verification** and shows both results. `/get-pre-qualified` and `/bank-authorization` permanently redirect here. |
| `/legal/*` | Privacy (GLBA + CCPA), Terms, Security & Encryption, Lending Disclosures (ECOA, MLA, PATRIOT Act, TILA), E-Sign Consent, FCRA Credit Authorization |

On successful submission every form shows: *"Thank you for submitting! After verification of your details, we will get back to you within the next 24 hours."* with a reference ID, and a confirmation email is sent (no sensitive data in emails).

## Motion & 3D

- **Preloader** — branded intro (once per session), curtain reveal.
- **Smooth scroll** (Lenis), top scroll-progress bar, page transitions (`app/template.tsx`).
- **Scroll-driven 3D hero** — the extruded shield emblem swings in, then rotates/recedes as you scroll; ribbons accelerate with scroll; parallax glass cards follow the mouse.
- **Scroll-morphing particle field** (`components/motion/ParticleMorph.tsx`) — ~5k particles reform into a new shape per section (galaxy → briefcase → gauge → emblem → shield → sphere → dollar → lock), part around the cursor and scatter with scroll speed. Sections opt in with `data-morph="shape"`.
- **Orbiting 3D chips & coins** around the hero emblem; **chapter rail** on the right edge (`data-chapter`).
- **3D call to action** (`components/three/CtaScene.tsx`) — the emblem among floating coins; **tilting depth cards** (`components/ui/Tilt.tsx`).
- **3D credit gyroscope** (`components/home/OrbitScene.tsx`) behind a live credit-score gauge.
- **Sticky stacking loan cards**, **pinned horizontal "How it works"**, velocity-reactive **marquee**, count-up **stats**, word-by-word **text reveals**, **magnetic buttons**, custom **cursor**.
- **Three 30-second motion films** (`public/videos/*.mp4`, posters `*.jpg`) — *What we offer*, *Check your credit score*, *Secure verification* — in the home page "Watch" section: hover to preview, click for a lightbox player. Rendered frame-by-frame from a canvas engine (sample data, illustrative score) and encoded H.264 with `+faststart`.
- All heavy effects are desktop-only and disabled for `prefers-reduced-motion`; WebGL canvases pause when off-screen.

## Credit score check & bank verification

| Feature | Module | Env |
| --- | --- | --- |
| Soft-pull credit score | `lib/server/credit.ts` | `CREDIT_PROVIDER=http`, `CREDIT_API_URL`, `CREDIT_API_KEY` |
| Bank account verification + routing lookup | `lib/server/bank-verify.ts`, `/api/routing` | `BANK_VERIFY_PROVIDER=http`, `BANK_VERIFY_URL`, `BANK_VERIFY_API_KEY` |

- **Development:** a *sandbox* provider runs automatically — simulated scores and a small routing directory, always labelled "Sandbox — simulated" in the UI.
- **Production:** sandbox is never used. Without a configured vendor, results show as "in progress" and are completed during manual verification. Adapt the request/response mapping in each module to your vendor (e.g. a bureau soft-pull reseller; GIACT / Plaid Identity Match / Finicity for accounts).
- Results are stored with the submission (`supabase/migrations/0002_verification.sql`).

## Brand assets

- `components/brand/mark-paths.ts` — the shield mark as vector path data (used by the SVG logo, the extruded 3D emblem and the particle morph).
- `public/brand/logo-horizontal-dark.svg`, `logo-horizontal-light.svg`, `logo-icon.svg`, `favicon.svg`; `app/icon.svg` is the browser favicon.
- `public/brand/logo-email.png` — header image in every email (loaded from `NEXT_PUBLIC_SITE_URL`); `og-image.png` — social sharing card.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev
```

In **development** without Supabase/encryption keys, forms validate and return a `DEV-…` reference but store nothing. In **production** the API refuses submissions (HTTP 503) until storage *and* encryption are configured — sensitive data is never accepted without somewhere safe to put it.

### Railway (Postgres)
1. Create a project with a **Postgres** service and a service for this repo (`railway.json` sets build/start/healthcheck).
2. On the app service set `DATABASE_URL=${{Postgres.DATABASE_URL}}` (private network), `DATA_ENCRYPTION_KEY`, `DATA_HASH_KEY`, `NEXT_PUBLIC_SITE_URL`.
3. `npm start` runs `scripts/migrate.mjs` (applies `supabase/migrations/*.sql` once each, tracked in `_migrations`) then `next start`.
4. Schedule the retention purge (Railway cron service or pg_cron) using the SQL at the bottom of `0001_init.sql`.

### Supabase (alternative)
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
Every application and contact message sends two emails: a confirmation **from noreply@cashadvanceamerica.site to the applicant**, and a summary **to contact@cashadvanceamerica.site** (Reply-To = applicant). SSN, DOB and full bank numbers are never emailed.
Verify `cashadvanceamerica.site` in Resend (add its SPF/DKIM records in DNS), then set `RESEND_API_KEY` on the host. `EMAIL_FROM` and `EMAIL_INTERNAL_TO` are optional overrides. Without the key, emails are skipped and a warning is logged.

### WhatsApp
`site.whatsapp` in `lib/site.ts` drives the floating button, contact card, footer link and application aside.

## Security architecture

- **Transport:** HSTS (preload), TLS only, `upgrade-insecure-requests`.
- **CSP:** per-request nonce + `strict-dynamic` via `proxy.ts`; `frame-ancestors 'none'`, `object-src 'none'`, `form-action 'self'`.
- **Headers:** `X-Frame-Options`, `nosniff`, strict `Referrer-Policy`, locked-down `Permissions-Policy`, COOP.
- **Field-level encryption:** SSN, DOB, routing & account numbers, IP addresses → AES-256-GCM (`lib/server/crypto.ts`) before insert; HMAC-SHA-256 blind indexes for de-duplication; only last-4 stored in clear.
- **API pipeline** (`lib/server/handler.ts`): same-origin check → rate limit → 16 KB body cap → honeypot → Zod validation (shared with the client) → persist → generic responses. Logs never include payloads.
- **Database:** RLS on, anon/authenticated revoked, service-role used server-side only.
- **Consent evidence:** versioned consent strings, typed-name signature and timestamp stored per submission.
- **Compliance statement** (`site.compliance` in `lib/site.ts`) shown in the application, footer, security page and emails. The bank step collects bank name, account and routing numbers only.

> The in-memory rate limiter works per instance. For serverless/multi-region hosting, back it with Redis (e.g. Upstash) or a Supabase table.

## ⚠️ Pre-launch compliance checklist

This codebase does **not** invent business facts. Before going live:

- [ ] Fill `lib/site.ts`: `legalName`, `address`, `phone`, `nmls`, `stateLicenses`, and set `businessModel` (`"broker"` vs `"lender"`) — this changes disclosures site-wide. A dev-only banner on legal pages lists what's missing.
- [ ] Confirm state lending/broker licensing requirements for every state you serve; restrict the state dropdown if needed.
- [ ] Have qualified counsel review all `/legal/*` pages, consent wording, and the ACH authorization.
- [ ] Confirm the substantiated claims used on the site: soft-inquiry pre-qualification, no application fee, 24-hour follow-up after verification, $500–$100,000 request range. Remove any you cannot support.
- [ ] Do **not** add rates, APRs, payment examples or "guaranteed approval" language without TILA/Reg Z–compliant disclosures.
- [ ] Have counsel approve the compliance statement wording in `lib/site.ts` ("designed to comply" is used deliberately rather than an absolute guarantee).
- [ ] Sign a permissible-purpose agreement with your credit bureau/reseller before pulling credit; send FCRA adverse-action notices.
- [ ] Complete a written information security program (FTC Safeguards Rule): qualified individual, risk assessment, MFA for staff, vendor oversight, incident response, annual report.
- [ ] Consider tokenized bank verification (e.g. Plaid/MX) instead of manually keyed account numbers, and Nacha account-validation requirements for first-use WEB debits.
- [ ] TCPA: keep SMS consent optional (as built) and honour STOP/HELP; register 10DLC for texting.
- [ ] Add analytics only if disclosed in the Privacy Policy and allowed by the CSP.
