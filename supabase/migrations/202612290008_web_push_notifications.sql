-- Private web-push subscription and VAPID key storage.
-- Only Edge Functions using the Supabase secret key can access these rows.
create table if not exists public.push_vapid_keys (
  id integer primary key check (id = 1),
  public_key text not null,
  private_key text not null,
  subject text not null default 'mailto:admin@maramadakki.org',
  created_at timestamptz not null default now()
);
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  topics text[] not null default array['news','events','bus','alerts']::text[],
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_success_at timestamptz
);
create table if not exists public.push_subscription_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists push_subscription_attempts_ip_created_idx
  on public.push_subscription_attempts(ip_hash, created_at desc);
create index if not exists push_subscriptions_active_idx
  on public.push_subscriptions(is_active, updated_at desc);
alter table public.push_vapid_keys enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.push_subscription_attempts enable row level security;
revoke all on public.push_vapid_keys from anon, authenticated;
revoke all on public.push_subscriptions from anon, authenticated;
revoke all on public.push_subscription_attempts from anon, authenticated;
grant all on public.push_vapid_keys to service_role;
grant all on public.push_subscriptions to service_role;
grant all on public.push_subscription_attempts to service_role;
