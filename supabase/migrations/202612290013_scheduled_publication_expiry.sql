-- Time-windowed publication for news and events.
-- is_published remains the administrator's approval flag; publish_at and
-- expires_at control when an approved record is visible on public pages.
alter table public.news add column if not exists publish_at timestamptz;
alter table public.news add column if not exists expires_at timestamptz;
alter table public.events add column if not exists publish_at timestamptz;
alter table public.events add column if not exists expires_at timestamptz;
create index if not exists news_public_schedule_idx on public.news(is_published,is_archived,publish_at,expires_at);
create index if not exists events_public_schedule_idx on public.events(is_published,is_archived,publish_at,expires_at);
