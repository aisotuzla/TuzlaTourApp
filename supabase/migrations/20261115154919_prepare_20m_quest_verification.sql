
-- Use a 20 metre geofence by default for every POI.
alter table public.quests
  alter column radius_meters set default 20;

update public.quests
set radius_meters = 20
where radius_meters <> 20;

-- Store the exact QR payload identifier separately from the quest's stable ID.
alter table public.quests
  add column if not exists qr_code_id text;

create unique index if not exists quests_qr_code_id_unique_idx
  on public.quests (qr_code_id)
  where qr_code_id is not null;

-- Support player completion lookups and quest-level reporting.
create index if not exists quest_completions_quest_id_idx
  on public.quest_completions (quest_id);

-- Audio currently has RLS enabled but no policies. Deny Data API table
-- privileges explicitly until a deliberate public/private access policy is designed.
revoke all privileges on table public."Audio" from anon, authenticated;
;
