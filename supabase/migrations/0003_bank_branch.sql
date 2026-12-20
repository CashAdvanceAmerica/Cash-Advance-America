-- Optional bank branch details collected on the application's bank step.
alter table public.bank_authorizations
  add column if not exists branch_name text check (char_length(branch_name) <= 100),
  add column if not exists branch_address text check (char_length(branch_address) <= 200);
