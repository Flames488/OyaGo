create table if not exists public.oyago_analytics_admins (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table if not exists public.oyago_analytics_events (
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 event_type text not null check(event_type in ('page_view','click','heartbeat','session_end','location_consent')),
 session_id text not null,
 visitor_id text not null,
 page_path text,
 page_title text,
 referrer text,
 click_label text,
 click_target text,
 active_seconds integer,
 screen_width integer,
 screen_height integer,
 user_agent text,
 latitude double precision,
 longitude double precision,
 accuracy_m double precision
);
create index if not exists oyago_analytics_events_created_at_idx on public.oyago_analytics_events(created_at desc);
create index if not exists oyago_analytics_events_session_idx on public.oyago_analytics_events(session_id);
create index if not exists oyago_analytics_events_type_idx on public.oyago_analytics_events(event_type);
alter table public.oyago_analytics_admins enable row level security;
alter table public.oyago_analytics_events enable row level security;
revoke all on public.oyago_analytics_admins from anon, authenticated;
grant select on public.oyago_analytics_admins to authenticated;
create policy "admins can read own admin row" on public.oyago_analytics_admins for select to authenticated using (user_id=(select auth.uid()));
revoke all on public.oyago_analytics_events from anon, authenticated;
create policy "analytics admins read events" on public.oyago_analytics_events for select to authenticated using (exists(select 1 from public.oyago_analytics_admins a where a.user_id=(select auth.uid())));
grant select on public.oyago_analytics_events to authenticated;
