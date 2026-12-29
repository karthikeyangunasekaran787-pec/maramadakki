-- Maramadakki platform foundation
-- Apply in Supabase SQL Editor. This migration creates schema only; it does not
-- create an administrator account or expose privileged credentials.

create extension if not exists pgcrypto;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

create table if not exists public.bus_operators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  operator_type text not null check (operator_type in ('government', 'private')),
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  route_code text unique,
  name text not null,
  origin text not null,
  destination text not null,
  via_stops text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.stops (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_ta text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  check ((latitude is null and longitude is null) or
         (latitude between -90 and 90 and longitude between -180 and 180))
);

create table if not exists public.route_stops (
  route_id uuid not null references public.routes(id) on delete cascade,
  stop_id uuid not null references public.stops(id) on delete restrict,
  stop_order integer not null check (stop_order > 0),
  primary key (route_id, stop_order),
  unique (route_id, stop_id)
);

create table if not exists public.buses (
  id uuid primary key default gen_random_uuid(),
  operator_id uuid references public.bus_operators(id) on delete set null,
  registration_number text unique,
  display_name text not null,
  bus_type text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  bus_id uuid not null references public.buses(id) on delete restrict,
  route_id uuid not null references public.routes(id) on delete restrict,
  service_date date not null,
  scheduled_departure time,
  scheduled_arrival time,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'running', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.vehicle_positions (
  id bigint generated always as identity primary key,
  trip_id uuid not null references public.trips(id) on delete cascade,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  speed_kmh numeric(6,2),
  recorded_at timestamptz not null,
  received_at timestamptz not null default now()
);

create index if not exists vehicle_positions_trip_recorded_idx
  on public.vehicle_positions (trip_id, recorded_at desc);

create table if not exists public.service_alerts (
  id uuid primary key default gen_random_uuid(),
  route_id uuid references public.routes(id) on delete set null,
  title text not null,
  message text not null,
  status text not null default 'active' check (status in ('active', 'resolved')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_ta text,
  body text not null,
  body_ta text,
  image_url text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_ta text,
  description text,
  description_ta text,
  venue text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  name_ta text,
  category text,
  description text,
  description_ta text,
  address text,
  phone text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default
    ('MM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  category text not null,
  subject text not null,
  description text not null,
  location_text text,
  contact_name text,
  contact_phone text,
  status text not null default 'received'
    check (status in ('received', 'reviewing', 'in_progress', 'resolved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.complaint_updates (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_ta text,
  description text,
  description_ta text,
  location_text text,
  status text not null default 'planned'
    check (status in ('planned', 'in_progress', 'completed', 'on_hold')),
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  update_text text not null,
  progress_percent integer check (progress_percent between 0 and 100),
  created_at timestamptz not null default now()
);

-- Row-level security: public can read published/public transport information.
-- Private complaint details are never readable by anonymous visitors.
do $$
declare t text;
begin
  foreach t in array array[
    'bus_operators','routes','stops','route_stops','buses','trips',
    'vehicle_positions','service_alerts','news','events','businesses',
    'complaints','complaint_updates','projects','project_updates'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

create policy "Public read active bus operators" on public.bus_operators
  for select to anon, authenticated using (is_active or public.is_platform_admin());
create policy "Public read active routes" on public.routes
  for select to anon, authenticated using (is_active or public.is_platform_admin());
create policy "Public read stops" on public.stops
  for select to anon, authenticated using (true);
create policy "Public read route stops" on public.route_stops
  for select to anon, authenticated using (true);
create policy "Public read active buses" on public.buses
  for select to anon, authenticated using (is_active or public.is_platform_admin());
create policy "Public read trips" on public.trips
  for select to anon, authenticated using (
    exists (select 1 from public.buses b where b.id = bus_id and b.is_active)
    or public.is_platform_admin()
  );
create policy "Public read recent vehicle positions" on public.vehicle_positions
  for select to anon, authenticated using (
    received_at > now() - interval '10 minutes' or public.is_platform_admin()
  );
create policy "Public read active alerts" on public.service_alerts
  for select to anon, authenticated using (
    status = 'active' and (ends_at is null or ends_at > now())
    or public.is_platform_admin()
  );
create policy "Public read published news" on public.news
  for select to anon, authenticated using (is_published or public.is_platform_admin());
create policy "Public read published events" on public.events
  for select to anon, authenticated using (is_published or public.is_platform_admin());
create policy "Public read published businesses" on public.businesses
  for select to anon, authenticated using (is_published or public.is_platform_admin());
create policy "Admin read complaints" on public.complaints
  for select to authenticated using (public.is_platform_admin());
create policy "Public submit complaints" on public.complaints
  for insert to anon, authenticated with check (status = 'received');
create policy "Admin update complaints" on public.complaints
  for update to authenticated using (public.is_platform_admin())
  with check (public.is_platform_admin());
create policy "Admin read complaint updates" on public.complaint_updates
  for select to authenticated using (public.is_platform_admin());
create policy "Admin manage complaint updates" on public.complaint_updates
  for all to authenticated using (public.is_platform_admin())
  with check (public.is_platform_admin());
create policy "Public read published projects" on public.projects
  for select to anon, authenticated using (is_published or public.is_platform_admin());
create policy "Public read updates for published projects" on public.project_updates
  for select to anon, authenticated using (
    exists (select 1 from public.projects p where p.id = project_id and p.is_published)
    or public.is_platform_admin()
  );

-- Only the admin claim can change operational/public content.
create policy "Admin manage bus operators" on public.bus_operators
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage routes" on public.routes
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage stops" on public.stops
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage route stops" on public.route_stops
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage buses" on public.buses
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage trips" on public.trips
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage positions" on public.vehicle_positions
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage alerts" on public.service_alerts
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage news" on public.news
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage events" on public.events
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage businesses" on public.businesses
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage projects" on public.projects
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());
create policy "Admin manage project updates" on public.project_updates
  for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());

-- No public read policy is created for complaint contact details or complaint history.


-- SQL privileges complement RLS. Policies alone do not grant table access.
grant usage on schema public to anon, authenticated;

grant select on public.bus_operators, public.routes, public.stops, public.route_stops,
  public.buses, public.trips, public.vehicle_positions, public.service_alerts,
  public.news, public.events, public.businesses, public.projects, public.project_updates
to anon, authenticated;

grant select, insert, update, delete on public.bus_operators, public.routes, public.stops,
  public.route_stops, public.buses, public.trips, public.vehicle_positions,
  public.service_alerts, public.news, public.events, public.businesses,
  public.projects, public.project_updates
to authenticated;

grant insert on public.complaints to anon, authenticated;
grant select, update on public.complaints to authenticated;
grant select, insert, update, delete on public.complaint_updates to authenticated;

grant usage, select on all sequences in schema public to authenticated;
