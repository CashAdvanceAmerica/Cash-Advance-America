-- Credit score (soft pull) and bank verification results.
alter table public.prequalification_requests
  add column if not exists credit_status text,
  add column if not exists credit_score smallint check (credit_score between 300 and 850),
  add column if not exists credit_band text,
  add column if not exists credit_model text,
  add column if not exists credit_checked_at timestamptz;

alter table public.loan_applications
  add column if not exists credit_status text,
  add column if not exists credit_score smallint check (credit_score between 300 and 850),
  add column if not exists credit_band text,
  add column if not exists credit_model text,
  add column if not exists credit_checked_at timestamptz;

alter table public.bank_authorizations
  add column if not exists verification_status text,
  add column if not exists verification_method text,
  add column if not exists verified_bank_name text,
  add column if not exists verified_at timestamptz;
