-- Recurring bus timetable support for Maramadakki.
create table if not exists public.bus_schedules (
  id uuid primary key default gen_random_uuid(),
  bus_id uuid not null references public.buses(id) on delete cascade,
  route_id uuid not null references public.routes(id) on delete cascade,
  departure_time time not null,
  arrival_time time,
  days_of_week smallint[] not null default array[0,1,2,3,4,5,6]::smallint[],
  service_label text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint bus_schedules_days_valid check (
    days_of_week <@ array[0,1,2,3,4,5,6]::smallint[]
    and cardinality(days_of_week) > 0
  )
);
create index if not exists bus_schedules_route_departure_idx
  on public.bus_schedules(route_id, departure_time) where is_active;
alter table public.bus_schedules enable row level security;
create policy "Public read active bus schedules" on public.bus_schedules
  for select to anon, authenticated
  using (is_active or public.is_platform_admin());
create policy "Admin manage bus schedules" on public.bus_schedules
  for all to authenticated
  using (public.is_platform_admin())
  with check (public.is_platform_admin());
grant select on public.bus_schedules to anon, authenticated;
grant select, insert, update, delete on public.bus_schedules to authenticated;
