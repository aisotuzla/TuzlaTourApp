-- Persist Walking to Health step-counter statistics in Neon.
-- Step data is informational only: no XP or reward is granted by this table.
create table if not exists public.player_step_stats (
  player_id uuid primary key references public.players(id) on delete cascade,
  steps_by_phase jsonb not null default '{"1":0,"2":0,"3":0,"4":0}'::jsonb,
  distance_meters_by_phase jsonb not null default '{"1":0,"2":0,"3":0,"4":0}'::jsonb,
  calories_by_phase jsonb not null default '{"1":0,"2":0,"3":0,"4":0}'::jsonb,
  total_steps integer not null default 0 check (total_steps >= 0),
  total_distance_meters numeric(12,2) not null default 0 check (total_distance_meters >= 0),
  total_calories numeric(12,2) not null default 0 check (total_calories >= 0),
  weight_kg numeric(6,2),
  height_cm integer,
  updated_at timestamptz not null default now()
);
create index if not exists player_step_stats_updated_idx on public.player_step_stats(updated_at desc);
