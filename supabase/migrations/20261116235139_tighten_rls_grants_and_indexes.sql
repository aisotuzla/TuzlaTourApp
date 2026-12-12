
-- Remove duplicate unique indexes while keeping the constraint-backed and pre-existing QR indexes.
drop index if exists public.quest_completions_player_quest_uidx;
drop index if exists public.quests_qr_code_id_hash_unique;

create index if not exists player_achievements_achievement_id_idx
  on public.player_achievements(achievement_id);
create index if not exists verification_attempts_quest_id_idx
  on public.verification_attempts(quest_id);
create index if not exists xp_transactions_quest_id_idx
  on public.xp_transactions(quest_id);

-- Consolidate equivalent SELECT policies to avoid repeated permissive policy evaluation.
drop policy if exists "Admins read all profiles" on public.profiles;
drop policy if exists "Players read own profile" on public.profiles;
create policy "Profiles visible to owner or admin" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or (select private.is_tuzla_admin()));

drop policy if exists "Admins read all completions" on public.quest_completions;
drop policy if exists "Players read own completions" on public.quest_completions;
create policy "Completions visible to owner or admin" on public.quest_completions
  for select to authenticated
  using ((select auth.uid()) = player_id or (select private.is_tuzla_admin()));

drop policy if exists "Admins read all XP transactions" on public.xp_transactions;
drop policy if exists "Players read own XP transactions" on public.xp_transactions;
create policy "XP transactions visible to owner or admin" on public.xp_transactions
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_tuzla_admin()));

-- Admin quest writes are performed through guarded RPCs. Public clients only read active quests.
drop policy if exists "Admins manage quests" on public.quests;

-- Explicit least-privilege grants. RLS remains the row-level authorization layer.
revoke all on table public."Audio", public.profiles, public.quests,
  public.quest_completions, public.xp_transactions, public.achievements,
  public.player_achievements, public.verification_attempts, public.user_roles
from anon, authenticated;

grant select on public.quests to anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, display_name) on public.profiles to authenticated;
grant update (display_name, leaderboard_opt_in) on public.profiles to authenticated;
grant select on public.quest_completions to authenticated;
grant select on public.xp_transactions to authenticated;
grant select on public.achievements to anon, authenticated;
grant select on public.player_achievements to authenticated;
grant select on public.verification_attempts to authenticated;

alter default privileges in schema public
  revoke all on tables from anon, authenticated;
;
