-- Record of every email the system sends (automatic receipts/notifications and
-- manual emails from the admin portal). Holds no SSNs, dates of birth or bank numbers.
create table if not exists public.email_log (
  id uuid primary key default gen_random_uuid(),
  reference_id text,                       -- related application / message reference, if any
  created_at timestamptz not null default now(),
  direction text not null default 'outbound' check (direction in ('outbound')),
  kind text not null check (kind in ('auto', 'manual')),
  template text check (char_length(template) <= 40),
  from_email text not null check (char_length(from_email) <= 200),
  to_email text not null check (char_length(to_email) <= 254),
  subject text not null check (char_length(subject) <= 200),
  body_text text check (char_length(body_text) <= 20000),
  status text not null check (status in ('sent', 'failed', 'skipped')),
  provider_id text,
  error text check (char_length(error) <= 300)
);

create index if not exists email_log_reference_idx on public.email_log (reference_id, created_at desc);
create index if not exists email_log_created_idx on public.email_log (created_at desc);

alter table public.email_log enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on public.email_log from anon, authenticated;
  end if;
end $$;
