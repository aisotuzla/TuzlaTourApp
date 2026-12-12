
-- Tuzla Tour Guide: gamification, secure quest verification, and dashboards.
-- Existing quest/profile/audio records are preserved.

alter table public.profiles
  add column if not exists leaderboard_opt_in boolean not null default false;

alter table public.quests
  add column if not exists gps_required boolean not null default false;

create table if not exists public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin')),
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

create table if not exists public.xp_transactions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null check (amount > 0),
  reason text not null check (reason in ('quest_completion','phase_bonus','achievement_bonus','admin_adjustment')),
  quest_id text references public.quests(id) on delete set null,
  phase integer check (phase between 1 and 4),
  idempotency_key text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create index if not exists xp_transactions_user_created_idx
  on public.xp_transactions(user_id, created_at desc);

create table if not exists public.achievements (
  id text primary key,
  title jsonb not null,
  description jsonb not null,
  icon text not null default '🏆',
  xp_reward integer not null default 0 check (xp_reward >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.player_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

create index if not exists player_achievements_user_idx
  on public.player_achievements(user_id, unlocked_at desc);

create table if not exists public.verification_attempts (
  id bigint generated always as identity primary key,
  player_id uuid references auth.users(id) on delete set null,
  quest_id text references public.quests(id) on delete set null,
  method text not null check (method in ('qr','gps','qr_gps')),
  succeeded boolean not null,
  failure_reason text,
  distance_meters numeric(8,2),
  created_at timestamptz not null default now()
);

create index if not exists verification_attempts_created_idx
  on public.verification_attempts(created_at desc);
create index if not exists verification_attempts_player_idx
  on public.verification_attempts(player_id, created_at desc);

-- Prevent double completion even if requests arrive simultaneously.
create unique index if not exists quest_completions_player_quest_uidx
  on public.quest_completions(player_id, quest_id);

-- XP and identity remain server-owned. No client insert/update/delete policies.
alter table public.user_roles enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.achievements enable row level security;
alter table public.player_achievements enable row level security;
alter table public.verification_attempts enable row level security;

drop policy if exists "Players read own XP transactions" on public.xp_transactions;
create policy "Players read own XP transactions"
  on public.xp_transactions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Players read active achievements" on public.achievements;
create policy "Players read active achievements"
  on public.achievements for select to authenticated
  using (is_active = true);

drop policy if exists "Players read own achievements" on public.player_achievements;
create policy "Players read own achievements"
  on public.player_achievements for select to authenticated
  using ((select auth.uid()) = user_id);

-- Private admin check used by RLS and privileged dashboard functions.
create or replace function private.is_tuzla_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'admin'
  );
$$;

revoke all on function private.is_tuzla_admin() from public;
grant execute on function private.is_tuzla_admin() to authenticated;

drop policy if exists "Admins manage quests" on public.quests;
create policy "Admins manage quests"
  on public.quests for all to authenticated
  using ((select private.is_tuzla_admin()))
  with check ((select private.is_tuzla_admin()));

drop policy if exists "Admins read verification attempts" on public.verification_attempts;
create policy "Admins read verification attempts"
  on public.verification_attempts for select to authenticated
  using ((select private.is_tuzla_admin()));

drop policy if exists "Admins read all XP transactions" on public.xp_transactions;
create policy "Admins read all XP transactions"
  on public.xp_transactions for select to authenticated
  using ((select private.is_tuzla_admin()));

drop policy if exists "Admins read all completions" on public.quest_completions;
create policy "Admins read all completions"
  on public.quest_completions for select to authenticated
  using ((select private.is_tuzla_admin()));

drop policy if exists "Admins read all profiles" on public.profiles;
create policy "Admins read all profiles"
  on public.profiles for select to authenticated
  using ((select private.is_tuzla_admin()));

grant select on public.xp_transactions, public.achievements, public.player_achievements to authenticated;
grant select on public.verification_attempts to authenticated;

-- Public-facing level calculation. Level 1 starts at 0 XP.
create or replace function public.tuzla_level_for_xp(p_xp bigint)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when greatest(coalesce(p_xp,0),0) >= 4000 then 6
    when greatest(coalesce(p_xp,0),0) >= 2500 then 5
    when greatest(coalesce(p_xp,0),0) >= 1500 then 4
    when greatest(coalesce(p_xp,0),0) >= 800 then 3
    when greatest(coalesce(p_xp,0),0) >= 300 then 2
    else 1
  end;
$$;

create or replace function public.tuzla_level_title(p_level integer)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_level
    when 1 then 'Explorer'
    when 2 then 'Adventurer'
    when 3 then 'Pathfinder'
    when 4 then 'Historian'
    when 5 then 'Tuzla Master'
    else 'Legend of Tuzla'
  end;
$$;

-- Player dashboard payload; only returns the signed-in player's own private data.
create or replace function public.get_my_tuzla_dashboard()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_xp bigint;
  v_level integer;
  v_next_level_xp integer;
  v_profile jsonb;
  v_completed jsonb;
  v_achievements jsonb;
  v_history jsonb;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select coalesce(sum(amount),0) into v_xp
  from public.xp_transactions where user_id = v_uid;

  v_level := public.tuzla_level_for_xp(v_xp);
  v_next_level_xp := case v_level
    when 1 then 300 when 2 then 800 when 3 then 1500
    when 4 then 2500 when 5 then 4000 else 4000 end;

  select jsonb_build_object(
    'display_name', p.display_name,
    'leaderboard_opt_in', p.leaderboard_opt_in
  ) into v_profile
  from public.profiles p where p.id = v_uid;

  select coalesce(jsonb_agg(jsonb_build_object(
    'quest_id', q.id, 'title', q.title, 'phase', q.phase,
    'xp_awarded', qc.xp_awarded, 'completed_at', qc.completed_at
  ) order by qc.completed_at desc), '[]'::jsonb)
  into v_completed
  from public.quest_completions qc
  join public.quests q on q.id = qc.quest_id
  where qc.player_id = v_uid;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id, 'title', a.title, 'description', a.description,
    'icon', a.icon, 'unlocked_at', pa.unlocked_at
  ) order by a.sort_order, pa.unlocked_at), '[]'::jsonb)
  into v_achievements
  from public.player_achievements pa
  join public.achievements a on a.id = pa.achievement_id
  where pa.user_id = v_uid;

  select coalesce(jsonb_agg(jsonb_build_object(
    'amount', x.amount, 'reason', x.reason, 'description', x.description,
    'created_at', x.created_at
  ) order by x.created_at desc), '[]'::jsonb)
  into v_history
  from (
    select * from public.xp_transactions
    where user_id = v_uid
    order by created_at desc limit 10
  ) x;

  return jsonb_build_object(
    'profile', coalesce(v_profile, '{}'::jsonb),
    'xp_total', v_xp,
    'level', v_level,
    'level_title', public.tuzla_level_title(v_level),
    'next_level_xp', v_next_level_xp,
    'xp_into_level', v_xp - case v_level
      when 1 then 0 when 2 then 300 when 3 then 800
      when 4 then 1500 when 5 then 2500 else 4000 end,
    'xp_for_level', case v_level
      when 1 then 300 when 2 then 500 when 3 then 700
      when 4 then 1000 when 5 then 1500 else 0 end,
    'quests_completed', jsonb_array_length(v_completed),
    'completed_quests', v_completed,
    'achievements', v_achievements,
    'recent_xp', v_history
  );
end;
$$;

-- Opt-in leaderboard: names and scores are shown only when the player opts in.
create or replace function public.get_tuzla_leaderboard(p_limit integer default 20)
returns table (
  player_rank bigint,
  display_name text,
  xp_total bigint,
  player_level integer,
  quests_completed bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  with scores as (
    select p.id,
      coalesce(nullif(trim(p.display_name),''), 'Tuzla Explorer') as name,
      coalesce(sum(x.amount),0)::bigint as xp,
      count(distinct qc.quest_id)::bigint as completed
    from public.profiles p
    left join public.xp_transactions x on x.user_id = p.id
    left join public.quest_completions qc on qc.player_id = p.id
    where p.leaderboard_opt_in = true
    group by p.id, p.display_name
  )
  select row_number() over (order by s.xp desc, s.completed desc, s.name)::bigint,
    s.name, s.xp, public.tuzla_level_for_xp(s.xp), s.completed
  from scores s
  order by s.xp desc, s.completed desc, s.name
  limit greatest(1, least(coalesce(p_limit,20),50));
$$;

-- Admin-only dashboard payload; no emails or auth metadata are exposed.
create or replace function public.get_tuzla_admin_dashboard(p_recent_limit integer default 20)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_result jsonb;
begin
  if not private.is_tuzla_admin() then
    raise exception 'Administrator access required';
  end if;

  select jsonb_build_object(
    'players_total', (select count(*) from public.profiles),
    'quests_total', (select count(*) from public.quests),
    'quests_active', (select count(*) from public.quests where is_active),
    'completions_total', (select count(*) from public.quest_completions),
    'xp_awarded_total', (select coalesce(sum(amount),0) from public.xp_transactions),
    'players_active_30d', (select count(distinct player_id) from public.quest_completions where completed_at >= now() - interval '30 days'),
    'top_players', coalesce((
      select jsonb_agg(to_jsonb(t)) from (
        select p.id, coalesce(nullif(trim(p.display_name),''),'Tuzla Explorer') as display_name,
          coalesce(sum(x.amount),0)::bigint as xp_total,
          public.tuzla_level_for_xp(coalesce(sum(x.amount),0)) as level,
          count(distinct qc.quest_id)::bigint as quests_completed
        from public.profiles p
        left join public.xp_transactions x on x.user_id=p.id
        left join public.quest_completions qc on qc.player_id=p.id
        group by p.id,p.display_name
        order by xp_total desc, quests_completed desc
        limit 10
      ) t
    ), '[]'::jsonb),
    'recent_completions', coalesce((
      select jsonb_agg(to_jsonb(t)) from (
        select qc.player_id, p.display_name, qc.quest_id, q.title,
          qc.xp_awarded, qc.completed_at
        from public.quest_completions qc
        join public.profiles p on p.id=qc.player_id
        join public.quests q on q.id=qc.quest_id
        order by qc.completed_at desc
        limit greatest(1,least(coalesce(p_recent_limit,20),100))
      ) t
    ), '[]'::jsonb),
    'recent_verification_attempts', coalesce((
      select jsonb_agg(to_jsonb(t)) from (
        select player_id, quest_id, method, succeeded, failure_reason, distance_meters, created_at
        from public.verification_attempts
        order by created_at desc
        limit greatest(1,least(coalesce(p_recent_limit,20),100))
      ) t
    ), '[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;

-- Completion is the only path that creates a completion and XP award.
-- QR-only is the default; GPS is enforced per quest when gps_required is enabled.
create or replace function public.complete_tuzla_quest(
  p_quest_id text,
  p_qr_payload text,
  p_lat double precision default null,
  p_lon double precision default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_quest public.quests%rowtype;
  v_distance double precision;
  v_completed_count integer;
  v_phase_count integer;
  v_phase_total integer;
  v_xp integer;
  v_level integer;
  v_achievement text;
begin
  if v_uid is null then
    return jsonb_build_object('ok',false,'code','auth_required');
  end if;

  select * into v_quest
  from public.quests q
  where q.id = p_quest_id and q.is_active = true
  for update;

  if not found then
    insert into public.verification_attempts(player_id,quest_id,method,succeeded,failure_reason)
    values (v_uid,nullif(p_quest_id,''),'qr',false,'quest_not_found_or_inactive');
    return jsonb_build_object('ok',false,'code','quest_not_found_or_inactive');
  end if;

  if v_quest.qr_code_id is null or length(trim(v_quest.qr_code_id)) = 0
     or trim(coalesce(p_qr_payload,'')) <> trim(v_quest.qr_code_id) then
    insert into public.verification_attempts(player_id,quest_id,method,succeeded,failure_reason)
    values (v_uid,v_quest.id,case when p_lat is null or p_lon is null then 'qr' else 'qr_gps' end,false,'invalid_qr');
    return jsonb_build_object('ok',false,'code','invalid_qr');
  end if;

  if v_quest.gps_required then
    if p_lat is null or p_lon is null or p_lat not between -90 and 90 or p_lon not between -180 and 180 then
      insert into public.verification_attempts(player_id,quest_id,method,succeeded,failure_reason)
      values (v_uid,v_quest.id,'qr_gps',false,'gps_required');
      return jsonb_build_object('ok',false,'code','gps_required');
    end if;

    if v_quest.location is null then
      insert into public.verification_attempts(player_id,quest_id,method,succeeded,failure_reason)
      values (v_uid,v_quest.id,'qr_gps',false,'quest_location_missing');
      return jsonb_build_object('ok',false,'code','quest_location_missing');
    end if;

    v_distance := extensions.st_distance(
      v_quest.location::extensions.geography,
      extensions.st_setsrid(extensions.st_makepoint(p_lon,p_lat),4326)::extensions.geography
    );

    if v_distance > v_quest.radius_meters then
      insert into public.verification_attempts(player_id,quest_id,method,succeeded,failure_reason,distance_meters)
      values (v_uid,v_quest.id,'qr_gps',false,'outside_radius',round(v_distance::numeric,2));
      return jsonb_build_object('ok',false,'code','outside_radius','distance_meters',round(v_distance::numeric,2),'radius_meters',v_quest.radius_meters);
    end if;
  end if;

  if exists (
    select 1 from public.quest_completions qc
    where qc.player_id=v_uid and qc.quest_id=v_quest.id
  ) then
    insert into public.verification_attempts(player_id,quest_id,method,succeeded,failure_reason)
    values (v_uid,v_quest.id,case when v_quest.gps_required then 'qr_gps' else 'qr' end,false,'already_completed');
    return jsonb_build_object('ok',false,'code','already_completed');
  end if;

  insert into public.quest_completions(player_id,quest_id,xp_awarded)
  values (v_uid,v_quest.id,v_quest.xp_reward);

  if v_quest.xp_reward > 0 then
    insert into public.xp_transactions(user_id,amount,reason,quest_id,idempotency_key,description)
    values (v_uid,v_quest.xp_reward,'quest_completion',v_quest.id,
      'quest:'||v_uid::text||':'||v_quest.id,'Quest completed: '||v_quest.id)
    on conflict (idempotency_key) do nothing;
  end if;

  insert into public.verification_attempts(player_id,quest_id,method,succeeded,distance_meters)
  values (v_uid,v_quest.id,case when v_quest.gps_required then 'qr_gps' else 'qr' end,true,v_distance);

  -- Phase bonus is granted exactly once when all currently active quests in that phase are complete.
  select count(*) into v_phase_total from public.quests q
    where q.phase=v_quest.phase and q.is_active=true;
  select count(*) into v_phase_count
    from public.quest_completions qc join public.quests q on q.id=qc.quest_id
    where qc.player_id=v_uid and q.phase=v_quest.phase and q.is_active=true;

  if v_phase_total > 0 and v_phase_count = v_phase_total then
    insert into public.xp_transactions(user_id,amount,reason,phase,idempotency_key,description)
    values (v_uid,
      case v_quest.phase when 1 then 150 when 2 then 200 when 3 then 250 when 4 then 500 end,
      'phase_bonus',v_quest.phase,
      'phase:'||v_uid::text||':'||v_quest.phase,
      case v_quest.phase when 4 then 'Grand finale bonus' else 'Phase '||v_quest.phase||' completed bonus' end)
    on conflict (idempotency_key) do nothing;
  end if;

  select count(*) into v_completed_count from public.quest_completions qc where qc.player_id=v_uid;

  -- Badge unlocks. Achievement rows are inserted once per player.
  foreach v_achievement in array array_remove(array[
    case when v_completed_count >= 1 then 'first_steps' end,
    case when v_completed_count >= 3 then 'city_roamer' end,
    case when v_completed_count >= 6 then 'curious_explorer' end,
    case when v_completed_count >= 12 then 'tuzla_master' end,
    case when v_phase_count = v_phase_total and v_quest.phase = 1 then 'phase_one' end,
    case when v_phase_count = v_phase_total and v_quest.phase = 2 then 'phase_two' end,
    case when v_phase_count = v_phase_total and v_quest.phase = 3 then 'phase_three' end,
    case when v_phase_count = v_phase_total and v_quest.phase = 4 then 'grand_finale' end
  ],null)
  loop
    insert into public.player_achievements(user_id,achievement_id)
    values (v_uid,v_achievement)
    on conflict do nothing;
  end loop;

  select coalesce(sum(amount),0) into v_xp
  from public.xp_transactions where user_id=v_uid;
  v_level := public.tuzla_level_for_xp(v_xp);

  return jsonb_build_object(
    'ok',true,'code','completed','quest_id',v_quest.id,
    'xp_awarded',v_quest.xp_reward,'xp_total',v_xp,
    'level',v_level,'level_title',public.tuzla_level_title(v_level),
    'phase_completed',v_phase_total > 0 and v_phase_count = v_phase_total
  );
end;
$$;

-- Seed achievement catalogue; idempotent and safe to rerun.
insert into public.achievements(id,title,description,icon,xp_reward,sort_order) values
('first_steps','{"en":"First Steps","bs":"Prvi koraci"}','{"en":"Complete your first quest.","bs":"Završi svoju prvu potragu."}','👣',0,1),
('city_roamer','{"en":"City Roamer","bs":"Gradski istraživač"}','{"en":"Complete 3 quests.","bs":"Završi 3 potrage."}','🧭',0,2),
('curious_explorer','{"en":"Curious Explorer","bs":"Radoznali istraživač"}','{"en":"Complete 6 quests.","bs":"Završi 6 potraga."}','🔎',0,3),
('phase_one','{"en":"Old Town Discoverer","bs":"Istraživač starog grada"}','{"en":"Complete phase 1.","bs":"Završi prvu fazu."}','🏛️',0,4),
('phase_two','{"en":"Salt Heritage Seeker","bs":"Tragač za solnim naslijeđem"}','{"en":"Complete phase 2.","bs":"Završi drugu fazu."}','🧂',0,5),
('phase_three','{"en":"Culture & Nature","bs":"Kultura i priroda"}','{"en":"Complete phase 3.","bs":"Završi treću fazu."}','🌿',0,6),
('grand_finale','{"en":"Grand Finale","bs":"Veliko finale"}','{"en":"Complete the final phase.","bs":"Završi završnu fazu."}','👑',0,7),
('tuzla_master','{"en":"Tuzla Master","bs":"Majstor Tuzle"}','{"en":"Complete all 12 quests.","bs":"Završi svih 12 potraga."}','🏆',0,8)
on conflict (id) do update set
  title=excluded.title, description=excluded.description, icon=excluded.icon,
  sort_order=excluded.sort_order, is_active=true;

-- Lock down RPC permissions. The browser may invoke only these controlled functions.
revoke all on function public.get_my_tuzla_dashboard() from public, anon;
revoke all on function public.get_tuzla_leaderboard(integer) from public, anon;
revoke all on function public.get_tuzla_admin_dashboard(integer) from public, anon;
revoke all on function public.complete_tuzla_quest(text,text,double precision,double precision) from public, anon;
grant execute on function public.get_my_tuzla_dashboard() to authenticated;
grant execute on function public.get_tuzla_leaderboard(integer) to authenticated;
grant execute on function public.get_tuzla_admin_dashboard(integer) to authenticated;
grant execute on function public.complete_tuzla_quest(text,text,double precision,double precision) to authenticated;

revoke insert, update, delete on public.xp_transactions from anon, authenticated;
revoke insert, update, delete on public.player_achievements from anon, authenticated;
revoke insert, update, delete on public.verification_attempts from anon, authenticated;
revoke insert, update, delete on public.user_roles from anon, authenticated;
;
