create table if not exists public.api_rate_limit_events (
  id bigint generated always as identity primary key,
  scope text not null check (scope in ('complaint-submit','complaint-lookup')),
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists api_rate_limit_events_lookup_idx on public.api_rate_limit_events(scope, ip_hash, created_at desc);
alter table public.api_rate_limit_events enable row level security;
revoke all on public.api_rate_limit_events from anon, authenticated;
grant all on public.api_rate_limit_events to service_role;
create or replace function public.consume_api_rate_limit(p_scope text,p_ip_hash text,p_window_seconds integer,p_maximum integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare v_count integer;
begin
  if p_scope not in ('complaint-submit','complaint-lookup')
     or p_ip_hash is null or length(p_ip_hash) <> 64
     or p_window_seconds < 1 or p_window_seconds > 86400
     or p_maximum < 1 or p_maximum > 100 then
    raise exception 'Invalid rate-limit request';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_scope),pg_catalog.hashtext(p_ip_hash));
  select count(*) into v_count from public.api_rate_limit_events
    where scope=p_scope and ip_hash=p_ip_hash
      and created_at > pg_catalog.now() - pg_catalog.make_interval(secs => p_window_seconds);
  if v_count >= p_maximum then return false; end if;
  insert into public.api_rate_limit_events(scope,ip_hash) values(p_scope,p_ip_hash);
  return true;
end;
$$;
revoke all on function public.consume_api_rate_limit(text,text,integer,integer) from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text,text,integer,integer) to service_role;
