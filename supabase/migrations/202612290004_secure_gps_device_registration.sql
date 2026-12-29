-- Secure per-device GPS registration and ingestion support.
create table if not exists public.gps_devices (
  id uuid primary key default gen_random_uuid(),
  bus_id uuid not null references public.buses(id) on delete restrict,
  token_hash text not null unique,
  label text,
  is_active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists gps_devices_bus_active_idx on public.gps_devices(bus_id) where is_active;
alter table public.gps_devices enable row level security;
revoke all on public.gps_devices from anon, authenticated;
create or replace function public.register_gps_device(p_bus_id uuid, p_label text default null)
returns table(device_id uuid, device_token text)
language plpgsql security definer set search_path = ''
as $$
declare v_token text; v_id uuid;
begin
  if not public.is_platform_admin() then raise exception 'Administrator access required' using errcode = '42501'; end if;
  if not exists (select 1 from public.buses b where b.id = p_bus_id and b.is_active) then raise exception 'Select an active bus'; end if;
  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.gps_devices(bus_id, token_hash, label)
  values (p_bus_id, encode(public.digest(convert_to(v_token, 'UTF8'), 'sha256'), 'hex'), nullif(left(trim(coalesce(p_label, '')), 120), ''))
  returning id into v_id;
  return query select v_id, v_token;
end; $$;
revoke all on function public.register_gps_device(uuid, text) from public, anon;
grant execute on function public.register_gps_device(uuid, text) to authenticated;
