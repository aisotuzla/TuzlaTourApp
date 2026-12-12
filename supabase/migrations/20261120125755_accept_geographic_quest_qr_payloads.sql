create or replace function public.tuzla_qr_payload_matches(
  p_payload text,
  p_expected_hash text,
  p_quest_location extensions.geography
)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $function$
declare
  v_coords text[];
  v_lat double precision;
  v_lon double precision;
begin
  if p_payload is null or length(trim(p_payload)) = 0 then
    return false;
  end if;

  if p_expected_hash is not null
     and length(trim(p_expected_hash)) > 0
     and p_expected_hash = encode(
       extensions.digest(convert_to(trim(p_payload), 'UTF8'), 'sha256'),
       'hex'
     ) then
    return true;
  end if;

  if p_quest_location is null then
    return false;
  end if;

  -- The installed physical quest markers encode their POI coordinates.
  -- Accept geo:lat,lon, Google Maps @lat,lon, map query coordinates,
  -- and a plain lat,lon payload. The quest RPC still applies the stricter
  -- player GPS geofence before any XP can be awarded.
  v_coords := regexp_match(
    trim(p_payload),
    '(?:geo:|@|[?&](?:q|query|ll|center)=)?\s*(-?[0-9]+(?:\.[0-9]+)?)(?:%2[cC]|,)\s*(-?[0-9]+(?:\.[0-9]+)?)',
    'i'
  );

  if v_coords is null then
    return false;
  end if;

  v_lat := v_coords[1]::double precision;
  v_lon := v_coords[2]::double precision;

  if v_lat not between -90 and 90 or v_lon not between -180 and 180 then
    return false;
  end if;

  return extensions.st_distance(
    p_quest_location,
    extensions.st_setsrid(extensions.st_makepoint(v_lon, v_lat), 4326)::extensions.geography
  ) <= 60;
exception
  when others then
    return false;
end;
$function$;

revoke all on function public.tuzla_qr_payload_matches(text,text,extensions.geography) from public, anon, authenticated;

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
as $function$
declare
  v_hash text;
  v_location extensions.geography;
  v_uid uuid := (select auth.uid());
begin
  if v_uid is null then
    return jsonb_build_object('ok',false,'code','auth_required');
  end if;

  select q.qr_code_id, q.location
    into v_hash, v_location
  from public.quests q
  where q.id = p_quest_id and q.is_active = true;

  if not found then
    return public.complete_tuzla_quest_legacy(p_quest_id,coalesce(p_qr_payload,''),p_lat,p_lon);
  end if;

  if not public.tuzla_qr_payload_matches(p_qr_payload,v_hash,v_location) then
    insert into public.verification_attempts(player_id,quest_id,method,succeeded,failure_reason)
    values (
      v_uid,p_quest_id,
      case when p_lat is null or p_lon is null then 'qr' else 'qr_gps' end,
      false,
      case when v_hash is null or length(trim(v_hash)) = 0 then 'qr_not_configured' else 'invalid_qr' end
    );
    return jsonb_build_object(
      'ok',false,
      'code',case when v_hash is null or length(trim(v_hash)) = 0 then 'qr_not_configured' else 'invalid_qr' end
    );
  end if;

  -- Pass the stored digest to the legacy completion routine. This keeps its
  -- existing transactional GPS-radius, duplicate-completion, XP and badge
  -- checks intact while the QR payload itself is validated above.
  return public.complete_tuzla_quest_legacy(p_quest_id,v_hash,p_lat,p_lon);
end;
$function$;

revoke all on function public.complete_tuzla_quest(text,text,double precision,double precision) from public, anon;
grant execute on function public.complete_tuzla_quest(text,text,double precision,double precision) to authenticated, service_role;;
