create table if not exists public.admin_audit_log (
  id bigint generated always as identity primary key,
  table_name text not null,
  record_id text,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  actor_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_log_created_at_idx on public.admin_audit_log(created_at desc);
alter table public.admin_audit_log enable row level security;
revoke all on public.admin_audit_log from anon, authenticated;
grant select on public.admin_audit_log to authenticated;
drop policy if exists "Platform admin reads audit log" on public.admin_audit_log;
create policy "Platform admin reads audit log" on public.admin_audit_log
for select to authenticated using (public.is_platform_admin());

create or replace function public.capture_admin_audit_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare v_row jsonb; v_id text;
begin
  if TG_OP = 'DELETE' then v_row := pg_catalog.to_jsonb(OLD);
  else v_row := pg_catalog.to_jsonb(NEW); end if;
  v_id := coalesce(v_row->>'id',v_row->>'reference_code');
  insert into public.admin_audit_log(table_name,record_id,action,actor_id)
  values(TG_TABLE_NAME,v_id,TG_OP,auth.uid());
  if TG_OP = 'DELETE' then return OLD; end if;
  return NEW;
end;
$$;
revoke all on function public.capture_admin_audit_event() from public, anon, authenticated;
do $$
declare t text;
begin
  foreach t in array array[
    'bus_operators','buses','routes','bus_schedules','gps_devices','trips',
    'news','events','businesses','complaints','complaint_updates','platform_content'
  ] loop
    execute format('drop trigger if exists admin_audit_capture on public.%I',t);
    execute format('create trigger admin_audit_capture after insert or update or delete on public.%I for each row execute function public.capture_admin_audit_event()',t);
  end loop;
end;
$$;
