-- Replace the SECURITY DEFINER registration RPC with ordinary RLS-protected
-- admin operations. The browser generates a one-time random token and stores
-- only its SHA-256 digest; the raw token is never persisted.
drop function if exists public.register_gps_device(uuid, text);
grant select, insert, update on public.gps_devices to authenticated;
create policy "Admin read GPS devices" on public.gps_devices
  for select to authenticated using (public.is_platform_admin());
create policy "Admin register GPS devices" on public.gps_devices
  for insert to authenticated with check (public.is_platform_admin());
create policy "Admin update GPS devices" on public.gps_devices
  for update to authenticated using (public.is_platform_admin())
  with check (public.is_platform_admin());
