-- Add covering indexes for frequently joined foreign-key columns.
create index if not exists bus_schedules_bus_id_idx on public.bus_schedules(bus_id);
create index if not exists buses_operator_id_idx on public.buses(operator_id);
create index if not exists complaint_updates_complaint_id_created_idx on public.complaint_updates(complaint_id, created_at desc);
create index if not exists project_updates_project_id_created_idx on public.project_updates(project_id, created_at desc);
create index if not exists route_stops_stop_id_idx on public.route_stops(stop_id);
create index if not exists service_alerts_route_id_idx on public.service_alerts(route_id);
create index if not exists trips_bus_id_service_date_idx on public.trips(bus_id, service_date desc);
create index if not exists trips_route_id_service_date_idx on public.trips(route_id, service_date desc);
drop policy if exists "Service role manages complaint rate events" on public.complaint_submission_events;
create policy "Service role manages complaint rate events"
  on public.complaint_submission_events for all to service_role
  using (true) with check (true);
