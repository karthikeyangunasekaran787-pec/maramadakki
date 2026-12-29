-- Keep modification timestamps accurate for public content and timetable records.
alter table public.bus_schedules add column if not exists updated_at timestamptz not null default now();
alter table public.news add column if not exists updated_at timestamptz not null default now();
alter table public.events add column if not exists updated_at timestamptz not null default now();
alter table public.businesses add column if not exists updated_at timestamptz not null default now();
alter table public.platform_content add column if not exists updated_at timestamptz not null default now();
create or replace function public.set_record_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end; $$;
do $$ declare t text; begin
 foreach t in array array['bus_schedules','news','events','businesses','platform_content'] loop
  execute format('drop trigger if exists set_updated_at on public.%I',t);
  execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_record_updated_at()',t);
 end loop;
end $$;

-- Archive is reversible and does not destroy public content.
alter table public.news add column if not exists is_archived boolean not null default false;
alter table public.events add column if not exists is_archived boolean not null default false;
alter table public.businesses add column if not exists is_archived boolean not null default false;
alter table public.platform_content add column if not exists is_archived boolean not null default false;
create index if not exists news_public_archive_idx on public.news(is_published,is_archived,published_at desc);
create index if not exists events_public_archive_idx on public.events(is_published,is_archived,starts_at);
create index if not exists businesses_public_archive_idx on public.businesses(is_published,is_archived,name);
create index if not exists platform_content_public_archive_idx on public.platform_content(content_type,is_published,is_archived,sort_order);
