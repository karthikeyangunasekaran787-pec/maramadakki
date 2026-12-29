-- Public complaint intake is routed through a rate-limited Edge Function.
-- Keep contact details and submission metadata inaccessible to browser roles.
create table if not exists public.complaint_submission_events (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists complaint_submission_events_ip_created_idx
  on public.complaint_submission_events (ip_hash, created_at desc);
alter table public.complaint_submission_events enable row level security;
revoke all on public.complaint_submission_events from anon, authenticated;
drop policy if exists "Public submit complaints" on public.complaints;
revoke insert on public.complaints from anon, authenticated;
grant insert on public.complaints to service_role;
grant select, insert, delete on public.complaint_submission_events to service_role;
