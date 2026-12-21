-- Optional branch street address, entered below the branch address on the bank step.
alter table public.bank_authorizations
  add column if not exists branch_street text check (char_length(branch_street) <= 150);
