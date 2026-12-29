alter table public.push_subscriptions
  add column if not exists language text not null default 'en';
do $$ begin
  if not exists (select 1 from pg_constraint where conname='push_subscriptions_language_check') then
    alter table public.push_subscriptions
      add constraint push_subscriptions_language_check check (language in ('en','ta'));
  end if;
end $$;
