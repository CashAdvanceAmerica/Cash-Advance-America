-- Cash Advance America — initial schema
-- Sensitive fields (*_enc) hold AES-256-GCM ciphertext produced by the app
-- server (lib/server/crypto.ts). The database never sees plaintext SSNs,
-- dates of birth, bank account or routing numbers.

create extension if not exists pgcrypto;

create table if not exists public.prequalification_requests (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'received'
    check (status in ('received','verifying','contacted','closed','withdrawn')),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  street text not null,
  unit text,
  city text not null,
  state char(2) not null,
  zip text not null,
  dob_enc text not null,
  ssn_enc text not null,
  ssn_last4 char(4) not null,
  ssn_hash text not null,
  loan_purpose text not null,
  loan_amount integer not null,
  annual_income integer not null,
  employment_status text not null,
  consent_terms_version text not null,
  consent_esign_version text not null,
  consent_credit_version text not null,
  consent_contact_version text,
  ip_enc text,
  user_agent text,
  purge_after timestamptz not null default now() + interval '25 months'
);

create table if not exists public.loan_applications (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'received'
    check (status in ('received','verifying','contacted','approved','declined','closed','withdrawn')),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  street text not null,
  unit text,
  city text not null,
  state char(2) not null,
  zip text not null,
  housing_status text not null,
  monthly_housing_payment integer not null,
  years_at_address integer not null,
  dob_enc text not null,
  ssn_enc text not null,
  ssn_last4 char(4) not null,
  ssn_hash text not null,
  loan_purpose text not null,
  loan_amount integer not null,
  employment_status text not null,
  employer_name text,
  job_title text,
  annual_income integer not null,
  pay_frequency text not null,
  military_status text not null,
  signature_name text not null,
  signed_at timestamptz not null,
  consent_terms_version text not null,
  consent_esign_version text not null,
  consent_credit_version text not null,
  consent_contact_version text,
  ip_enc text,
  user_agent text,
  -- ECOA/Reg B: retain application records at least 25 months after action.
  purge_after timestamptz not null default now() + interval '25 months'
);

create table if not exists public.bank_authorizations (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  related_reference text,
  created_at timestamptz not null default now(),
  status text not null default 'received'
    check (status in ('received','verified','revoked','closed')),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  account_holder text not null,
  bank_name text not null,
  account_type text not null check (account_type in ('checking','savings')),
  routing_enc text not null,
  account_enc text not null,
  account_last4 char(4) not null,
  account_hash text not null,
  signature_name text not null,
  signed_at timestamptz not null,
  revoked_at timestamptz,
  consent_ach_version text not null,
  consent_esign_version text not null,
  consent_terms_version text not null,
  ip_enc text,
  user_agent text,
  -- NACHA: retain authorizations 2 years after termination/revocation.
  purge_after timestamptz not null default now() + interval '25 months'
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  topic text not null,
  message text not null,
  ip_enc text,
  user_agent text,
  purge_after timestamptz not null default now() + interval '13 months'
);

create index if not exists prequal_ssn_hash_idx on public.prequalification_requests (ssn_hash);
create index if not exists apps_ssn_hash_idx on public.loan_applications (ssn_hash);
create index if not exists bank_account_hash_idx on public.bank_authorizations (account_hash);

-- Row Level Security: ON, with no policies for anon/authenticated roles.
-- Only the server (service role) can read or write these tables.
alter table public.prequalification_requests enable row level security;
alter table public.loan_applications        enable row level security;
alter table public.bank_authorizations      enable row level security;
alter table public.contact_messages         enable row level security;

-- (Supabase roles; skipped on plain Postgres such as Railway, where only the
--  app's own database user exists.)
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.prequalification_requests, public.loan_applications,
      public.bank_authorizations, public.contact_messages from anon, authenticated;
  end if;
end $$;

-- Retention: run daily (Supabase → Database → Cron, or pg_cron):
--   select cron.schedule('purge-expired', '15 3 * * *', $$
--     delete from public.prequalification_requests where purge_after < now();
--     delete from public.loan_applications        where purge_after < now();
--     delete from public.bank_authorizations      where purge_after < now() and (revoked_at is not null or status = 'closed');
--     delete from public.contact_messages         where purge_after < now();
--   $$);
