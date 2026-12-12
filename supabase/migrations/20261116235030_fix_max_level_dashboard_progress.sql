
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
  if v_uid is null then raise exception 'Authentication required'; end if;

  select coalesce(sum(amount),0) into v_xp
  from public.xp_transactions where user_id=v_uid;

  v_level := public.tuzla_level_for_xp(v_xp);
  v_next_level_xp := case v_level
    when 1 then 300 when 2 then 800 when 3 then 1500
    when 4 then 2500 when 5 then 4000 else null end;

  select jsonb_build_object(
    'display_name',p.display_name,
    'leaderboard_opt_in',p.leaderboard_opt_in
  ) into v_profile
  from public.profiles p where p.id=v_uid;

  select coalesce(jsonb_agg(jsonb_build_object(
    'quest_id',q.id,'title',q.title,'phase',q.phase,
    'xp_awarded',qc.xp_awarded,'completed_at',qc.completed_at
  ) order by qc.completed_at desc),'[]'::jsonb)
  into v_completed
  from public.quest_completions qc
  join public.quests q on q.id=qc.quest_id
  where qc.player_id=v_uid;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id',a.id,'title',a.title,'description',a.description,
    'icon',a.icon,'unlocked_at',pa.unlocked_at
  ) order by a.sort_order,pa.unlocked_at),'[]'::jsonb)
  into v_achievements
  from public.player_achievements pa
  join public.achievements a on a.id=pa.achievement_id
  where pa.user_id=v_uid;

  select coalesce(jsonb_agg(jsonb_build_object(
    'amount',x.amount,'reason',x.reason,'description',x.description,
    'created_at',x.created_at
  ) order by x.created_at desc),'[]'::jsonb)
  into v_history
  from (
    select * from public.xp_transactions
    where user_id=v_uid
    order by created_at desc limit 10
  ) x;

  return jsonb_build_object(
    'profile',coalesce(v_profile,'{}'::jsonb),
    'xp_total',v_xp,
    'level',v_level,
    'level_title',public.tuzla_level_title(v_level),
    'next_level_xp',v_next_level_xp,
    'xp_into_level',v_xp-case v_level
      when 1 then 0 when 2 then 300 when 3 then 800
      when 4 then 1500 when 5 then 2500 else 4000 end,
    'xp_for_level',case v_level
      when 1 then 300 when 2 then 500 when 3 then 700
      when 4 then 1000 when 5 then 1500 else 0 end,
    'quests_completed',jsonb_array_length(v_completed),
    'completed_quests',v_completed,
    'achievements',v_achievements,
    'recent_xp',v_history
  );
end;
$$;
;
