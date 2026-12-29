-- Split admin ALL policies into write-only policies.
-- Public SELECT policies already include admin access where appropriate; this
-- removes duplicate permissive SELECT policy evaluation without changing access.
do $$
declare t text;
begin
  foreach t in array array[
    'bus_operators','bus_schedules','buses','businesses','complaint_updates',
    'events','news','project_updates','projects','route_stops','routes',
    'service_alerts','stops','trips','vehicle_positions'
  ] loop
    execute format('drop policy if exists %I on public.%I',
      case t
        when 'bus_operators' then 'Admin manage bus operators'
        when 'bus_schedules' then 'Admin manage bus schedules'
        when 'buses' then 'Admin manage buses'
        when 'businesses' then 'Admin manage businesses'
        when 'complaint_updates' then 'Admin manage complaint updates'
        when 'events' then 'Admin manage events'
        when 'news' then 'Admin manage news'
        when 'project_updates' then 'Admin manage project updates'
        when 'projects' then 'Admin manage projects'
        when 'route_stops' then 'Admin manage route stops'
        when 'routes' then 'Admin manage routes'
        when 'service_alerts' then 'Admin manage alerts'
        when 'stops' then 'Admin manage stops'
        when 'trips' then 'Admin manage trips'
        when 'vehicle_positions' then 'Admin manage positions'
      end, t);
    execute format('create policy %I on public.%I for insert to authenticated with check (public.is_platform_admin())',
      'Admin insert ' || t, t);
    execute format('create policy %I on public.%I for update to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin())',
      'Admin update ' || t, t);
    execute format('create policy %I on public.%I for delete to authenticated using (public.is_platform_admin())',
      'Admin delete ' || t, t);
  end loop;
end $$;
