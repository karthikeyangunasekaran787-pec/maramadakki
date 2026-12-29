drop policy if exists "Service role manages VAPID keys" on public.push_vapid_keys;
create policy "Service role manages VAPID keys" on public.push_vapid_keys
  for all to service_role using (true) with check (true);
drop policy if exists "Service role manages push subscriptions" on public.push_subscriptions;
create policy "Service role manages push subscriptions" on public.push_subscriptions
  for all to service_role using (true) with check (true);
drop policy if exists "Service role manages push rate events" on public.push_subscription_attempts;
create policy "Service role manages push rate events" on public.push_subscription_attempts
  for all to service_role using (true) with check (true);
