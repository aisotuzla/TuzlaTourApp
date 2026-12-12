
-- Store only a SHA-256 digest in the public quest row; never expose the QR payload itself.
create unique index if not exists quests_qr_code_id_hash_unique
  on public.quests(qr_code_id) where qr_code_id is not null;

update public.quests set gps_required = true where is_active = true;

alter function public.complete_tuzla_quest(text,text,double precision,double precision)
  rename to complete_tuzla_quest_legacy;

revoke all on function public.complete_tuzla_quest_legacy(text,text,double precision,double precision)
  from public, anon, authenticated;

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
  v_hash text;
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    return jsonb_build_object('ok',false,'code','auth_required');
  end if;

  select q.qr_code_id into v_hash
  from public.quests q
  where q.id=p_quest_id and q.is_active=true;

  if not found then
    return public.complete_tuzla_quest_legacy(p_quest_id,coalesce(p_qr_payload,''),p_lat,p_lon);
  end if;

  if v_hash is null or p_qr_payload is null or
     v_hash <> encode(extensions.digest(convert_to(trim(p_qr_payload),'UTF8'),'sha256'),'hex') then
    insert into public.verification_attempts(player_id,quest_id,method,succeeded,failure_reason)
    values (
      v_uid,p_quest_id,
      case when p_lat is null or p_lon is null then 'qr' else 'qr_gps' end,
      false,'invalid_qr'
    );
    return jsonb_build_object('ok',false,'code','invalid_qr');
  end if;

  return public.complete_tuzla_quest_legacy(p_quest_id,v_hash,p_lat,p_lon);
end;
$$;

revoke all on function public.complete_tuzla_quest(text,text,double precision,double precision)
  from public, anon;
grant execute on function public.complete_tuzla_quest(text,text,double precision,double precision)
  to authenticated;

create or replace function public.admin_set_tuzla_quest_qr(
  p_quest_id text,
  p_qr_payload text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text;
begin
  if not private.is_tuzla_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_qr_payload is null or length(trim(p_qr_payload)) < 16 then
    raise exception 'QR payload must contain at least 16 characters';
  end if;
  if not exists (select 1 from public.quests where id=p_quest_id) then
    raise exception 'Quest not found';
  end if;

  v_hash := encode(extensions.digest(convert_to(trim(p_qr_payload),'UTF8'),'sha256'),'hex');
  if exists (select 1 from public.quests where qr_code_id=v_hash and id<>p_quest_id) then
    raise exception 'This QR payload is already assigned to another quest';
  end if;

  update public.quests
  set qr_code_id=v_hash,gps_required=true
  where id=p_quest_id;

  return jsonb_build_object('ok',true,'quest_id',p_quest_id,'qr_configured',true,'gps_required',true);
end;
$$;
revoke all on function public.admin_set_tuzla_quest_qr(text,text) from public,anon;
grant execute on function public.admin_set_tuzla_quest_qr(text,text) to authenticated;

create or replace function public.admin_get_tuzla_quest_config()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_tuzla_admin() then
    raise exception 'Administrator access required';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id',q.id,'title',q.title,'qr_configured',q.qr_code_id is not null,
      'gps_required',q.gps_required,'radius_meters',q.radius_meters,
      'xp_reward',q.xp_reward,'is_active',q.is_active
    ) order by q.phase,q.id)
    from public.quests q
  ),'[]'::jsonb);
end;
$$;
revoke all on function public.admin_get_tuzla_quest_config() from public,anon;
grant execute on function public.admin_get_tuzla_quest_config() to authenticated;
;
