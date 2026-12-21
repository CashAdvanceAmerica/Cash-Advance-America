-- Names and sizes of files attached to emails (file contents are never stored).
alter table public.email_log
  add column if not exists attachments jsonb;
