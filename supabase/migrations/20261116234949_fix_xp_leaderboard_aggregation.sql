
create or replace function public.get_tuzla_leaderboard(p_limit integer default 20)
returns table(player_rank bigint, display_name text, xp_total bigint, player_level integer, quests_completed bigint)
language sql
stable
security definer
set search_path = ''
as $$
  with xp_scores as (
    select x.user_id, coalesce(sum(x.amount),0)::bigint as xp
    from public.xp_transactions x
    group by x.user_id
  ),
  quest_scores as (
    select c.player_id, count(distinct c.quest_id)::bigint as completed
    from public.quest_completions c
    group by c.player_id
  ),
  scores as (
    select p.id,
      coalesce(nullif(trim(p.display_name),''),'Tuzla Explorer') as name,
      coalesce(xs.xp,0)::bigint as xp,
      coalesce(qs.completed,0)::bigint as completed
    from public.profiles p
    left join xp_scores xs on xs.user_id=p.id
    left join quest_scores qs on qs.player_id=p.id
    where p.leaderboard_opt_in=true
  )
  select row_number() over(order by s.xp desc,s.completed desc,s.name)::bigint,
    s.name,s.xp,public.tuzla_level_for_xp(s.xp),s.completed
  from scores s
  order by s.xp desc,s.completed desc,s.name
  limit greatest(1,least(coalesce(p_limit,20),50));
$$;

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
    'players_total',(select count(*) from public.profiles),
    'quests_total',(select count(*) from public.quests),
    'quests_active',(select count(*) from public.quests where is_active),
    'completions_total',(select count(*) from public.quest_completions),
    'xp_awarded_total',(select coalesce(sum(amount),0) from public.xp_transactions),
    'players_active_30d',(select count(distinct player_id) from public.quest_completions where completed_at >= now()-interval '30 days'),
    'top_players',coalesce((
      with xp_scores as (
        select user_id,coalesce(sum(amount),0)::bigint as xp
        from public.xp_transactions group by user_id
      ),
      quest_scores as (
        select player_id,count(distinct quest_id)::bigint as completed
        from public.quest_completions group by player_id
      )
      select jsonb_agg(to_jsonb(t)) from (
        select p.id,
          coalesce(nullif(trim(p.display_name),''),'Tuzla Explorer') as display_name,
          coalesce(xs.xp,0)::bigint as xp_total,
          public.tuzla_level_for_xp(coalesce(xs.xp,0)) as level,
          coalesce(qs.completed,0)::bigint as quests_completed
        from public.profiles p
        left join xp_scores xs on xs.user_id=p.id
        left join quest_scores qs on qs.player_id=p.id
        order by xp_total desc,quests_completed desc,display_name
        limit 10
      ) t
    ),'[]'::jsonb),
    'recent_completions',coalesce((
      select jsonb_agg(to_jsonb(t)) from (
        select qc.player_id,p.display_name,qc.quest_id,q.title,qc.xp_awarded,qc.completed_at
        from public.quest_completions qc
        join public.profiles p on p.id=qc.player_id
        join public.quests q on q.id=qc.quest_id
        order by qc.completed_at desc
        limit greatest(1,least(coalesce(p_recent_limit,20),100))
      ) t
    ),'[]'::jsonb),
    'recent_verification_attempts',coalesce((
      select jsonb_agg(to_jsonb(t)) from (
        select player_id,quest_id,method,succeeded,failure_reason,distance_meters,created_at
        from public.verification_attempts
        order by created_at desc
        limit greatest(1,least(coalesce(p_recent_limit,20),100))
      ) t
    ),'[]'::jsonb)
  ) into v_result;

  return v_result;
end;
$$;
;
