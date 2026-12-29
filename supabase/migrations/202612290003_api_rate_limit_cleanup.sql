drop table if exists public.complaint_lookup_events;
create index if not exists api_rate_limit_events_created_at_idx on public.api_rate_limit_events(created_at);
drop policy if exists "Service role manages public API rate limits" on public.api_rate_limit_events;
create policy "Service role manages public API rate limits"
on public.api_rate_limit_events for all to service_role
using (true) with check (true);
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
  delete from public.api_rate_limit_events
    where created_at < pg_catalog.now() - interval '24 hours';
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
