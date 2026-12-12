-- Tuzla Quest player and progression foundation.
-- Apply after 001_locations_qr_schema.sql. Authentication remains with Supabase;
-- this database stores the verified Supabase subject, never passwords or access tokens.

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  auth_provider text not null default 'supabase',
  auth_subject uuid not null,
  email text,
  display_name text not null default 'Guest explorer',
  avatar_url text,
  locale text not null default 'en' check (locale in ('bs','en','de','tr')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (auth_provider, auth_subject)
);

create table if not exists public.quest_phases (
  id smallint primary key check (id between 1 and 4),
  slug text not null unique,
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  sort_order smallint not null unique,
  badge_key text,
  is_active boolean not null default true
);

create table if not exists public.quests (
  id text primary key,
  phase_id smallint not null references public.quest_phases(id),
  location_id text not null unique references public.locations(id),
  target_latitude double precision not null check (target_latitude between -90 and 90),
  target_longitude double precision not null check (target_longitude between -180 and 180),
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  xp_reward integer not null default 100 check (xp_reward >= 0),
  sort_order smallint not null,
  geofence_radius_meters integer not null default 20 check (geofence_radius_meters = 20),
  reward_key text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists quests_phase_order_idx on public.quests(phase_id, sort_order) where is_active;

-- Normalize any pre-existing QR/Quest rows to the one authoritative radius.
alter table public.qr_codes alter column radius_meters set default 20;
update public.qr_codes set radius_meters = 20 where radius_meters <> 20;
update public.quests set geofence_radius_meters = 20 where geofence_radius_meters <> 20;

create table if not exists public.quest_completions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  quest_id text not null references public.quests(id),
  location_id text not null references public.locations(id),
  qr_code_id uuid not null references public.qr_codes(id),
  xp_awarded integer not null check (xp_awarded >= 0),
  distance_meters numeric(9,2),
  completed_at timestamptz not null default now(),
  unique (player_id, quest_id)
);
create index if not exists quest_completions_player_time_idx
  on public.quest_completions(player_id, completed_at desc);

-- Immutable XP audit trail. Current XP is the sum of entries, not a mutable counter.
create table if not exists public.xp_ledger (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  amount integer not null check (amount <> 0),
  event_type text not null check (event_type in ('quest_completion','admin_adjustment','reward_reversal')),
  event_key text not null unique,
  quest_completion_id uuid references public.quest_completions(id),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists xp_ledger_player_time_idx on public.xp_ledger(player_id, created_at desc);

create table if not exists public.reward_catalog (
  id text primary key,
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  reward_type text not null default 'badge',
  phase_id smallint references public.quest_phases(id),
  image_path text,
  partner_name text,
  terms jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.player_rewards (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players(id) on delete cascade,
  reward_id text not null references public.reward_catalog(id),
  source_completion_id uuid references public.quest_completions(id),
  status text not null default 'unlocked' check (status in ('unlocked','redeemed','expired','revoked')),
  unlocked_at timestamptz not null default now(),
  redeemed_at timestamptz,
  unique (player_id, reward_id)
);
create index if not exists player_rewards_player_idx on public.player_rewards(player_id, unlocked_at desc);

create table if not exists public.admin_roles (
  player_id uuid primary key references public.players(id) on delete cascade,
  role text not null check (role in ('admin','editor','operator')),
  granted_at timestamptz not null default now(),
  granted_by uuid references public.players(id)
);

-- Canonical four-phase structure and the 12 POIs from QUEST_GAME_MANUAL.md.
insert into public.quest_phases (id, slug, title, description, sort_order, badge_key) values
(1,'old-town','{"en":"Old Town","bs":"Stara čaršija"}','{"en":"The historical heart of Tuzla.","bs":"Historijsko srce Tuzle."}',1,'phase_1'),
(2,'bosnian-kingdom','{"en":"Bosnian Kingdom","bs":"Bosansko kraljevstvo"}','{"en":"Medieval heritage, local gastronomy and salt history.","bs":"Srednjovjekovna baština, lokalna gastronomija i historija soli."}',2,'phase_2'),
(3,'pannonian-sailor','{"en":"Pannonian Sailor","bs":"Panonski mornar"}','{"en":"Lakes, saline waterfalls, nature and art.","bs":"Jezera, slani slapovi, priroda i umjetnost."}',3,'phase_3'),
(4,'grand-finale','{"en":"Winner of Salt City","bs":"Pobjednik Slanog Grada"}','{"en":"The final destination of Tuzla Quest.","bs":"Završna destinacija Tuzla Questa."}',4,'grand_finale')
on conflict (id) do update set slug=excluded.slug,title=excluded.title,description=excluded.description,sort_order=excluded.sort_order,badge_key=excluded.badge_key;

insert into public.quests (id,phase_id,location_id,target_latitude,target_longitude,title,description,xp_reward,sort_order,reward_key) values
('trg_slobode',1,'freedom-square',44.5395175,18.6749037,'{"en":"Freedom Square","bs":"Trg slobode"}','{"en":"The largest city square in Bosnia and Herzegovina, centered around the landmark fountain.","bs":"Najveći gradski trg u Bosni i Hercegovini, sa prepoznatljivom centralnom fontanom."}',100,1,null),
('stara_cesma',1,'drinking-fountain',44.5389820,18.6755800,'{"en":"Old Town Fountain","bs":"Stara česma"}','{"en":"Historic stone public fountain dating back to the late 19th century.","bs":"Historijska kamena javna česma iz kasnog 19. stoljeća."}',100,2,null),
('kapija',1,'kapija',44.5386300,18.6768050,'{"en":"Kapija Memorial","bs":"Memorijal Kapija"}','{"en":"Memorial honoring the young people killed on 25 May 1995.","bs":"Spomenik mladima stradalim 25. maja 1995. godine."}',100,3,null),
('mesa_selimovic',1,'mesa-selimovic',44.5370993,18.6781216,'{"en":"Meša Selimović Monument","bs":"Spomenik Meši Selimoviću"}','{"en":"Monument to Tuzla-born writer Meša Selimović and painter Ismet Mujezinović.","bs":"Spomenik tuzlanskom književniku Meši Selimoviću i slikaru Ismetu Mujezinoviću."}',100,4,null),
('tvrtko_park',2,'king-tvrtko-i',44.5380826,18.6783327,'{"en":"King Tvrtko Park","bs":"Park kralja Tvrtka"}','{"en":"Monument of the first King of Bosnia, Tvrtko I Kotromanić.","bs":"Spomenik prvom bosanskom kralju Tvrtku I Kotromaniću."}',100,1,'tvrtko_scratch_card'),
('palacinkara',2,'panckaces-house-bagi',44.5383762,18.6775339,'{"en":"Bagi Crêperie","bs":"Palačinkara kod Bagija"}','{"en":"Local sweet gastronomy destination in the pedestrian core.","bs":"Poznata lokalna gastronomska destinacija u pješačkoj zoni."}',100,2,null),
('salt_square',2,'salt-square',44.5382182,18.6759398,'{"en":"Salt Square","bs":"Soni trg"}','{"en":"Archaeological square celebrating Tuzla’s salt-extraction heritage.","bs":"Arheološki trg posvećen tuzlanskoj tradiciji eksploatacije soli."}',100,3,null),
('panonika',3,'pannonian-lakes',44.5390760,18.6794880,'{"en":"Pannonian Salt Lakes","bs":"Panonska jezera"}','{"en":"Salt lakes in the city center with mineral water and pebble beaches.","bs":"Slana jezera u centru grada sa mineralnom vodom i šljunčanim plažama."}',100,1,null),
('slapovi',3,'slapovi',44.5404243,18.6819408,'{"en":"Saline Waterfalls","bs":"Slani slapovi"}','{"en":"Therapeutic saline waterfalls within the Pannonian complex.","bs":"Slani slapovi u sklopu kompleksa Panonika."}',100,2,null),
('slana_banja',3,'slana-banja',44.5369610,18.6879830,'{"en":"Slana Banja Park","bs":"Park Slana Banja"}','{"en":"Forested memorial park with walking avenues and viewpoints.","bs":"Šumski memorijalni park sa šetalištima i vidikovcima."}',100,3,null),
('atelje_ismet',3,'atelje-ismet-mujezinovic',44.5371465,18.6810454,'{"en":"Atelier Ismet Mujezinović","bs":"Atelje Ismet Mujezinović"}','{"en":"Preserved studio and gallery of a major Bosnian artist.","bs":"Sačuvani atelje i galerija jednog od najznačajnijih bh. umjetnika."}',100,4,null),
('bingo_city_centar',4,'bingo-city-center',44.5321770,18.6517430,'{"en":"Bingo City Center","bs":"Bingo City Centar"}','{"en":"Modern retail, cinema and gathering hub marking the quest finale.","bs":"Savremeni trgovački, kino i društveni centar koji označava finale potrage."}',100,1,'grand_finale_badge')
on conflict (id) do update set phase_id=excluded.phase_id,location_id=excluded.location_id,target_latitude=excluded.target_latitude,target_longitude=excluded.target_longitude,title=excluded.title,description=excluded.description,xp_reward=excluded.xp_reward,sort_order=excluded.sort_order,reward_key=excluded.reward_key;

insert into public.reward_catalog (id,title,description,reward_type,phase_id) values
('tvrtko_scratch_card','{"en":"King Tvrtko Scratch Card","bs":"Grebalica kralja Tvrtka"}','{"en":"Digital scratch-card reward unlocked at King Tvrtko Park.","bs":"Digitalna grebalica koja se otključava u Parku kralja Tvrtka."}','digital',2),
('grand_finale_badge','{"en":"Grand Finale Master Badge","bs":"Značka pobjednika Slanog Grada"}','{"en":"Final Tuzla Quest completion badge.","bs":"Završna značka za kompletiran Tuzla Quest."}','badge',4)
on conflict (id) do update set title=excluded.title,description=excluded.description,reward_type=excluded.reward_type,phase_id=excluded.phase_id;

-- Application tables are server-only. Do not grant anon/authenticated access.


-- Atomic, server-authoritative Quest claim. The caller must first validate the
-- Supabase JWT and pass its subject UUID; clients cannot call this SQL directly.
create or replace function public.complete_tuzla_quest(
  p_auth_subject uuid,
  p_quest_id text,
  p_qr_payload text,
  p_lat double precision,
  p_lon double precision
) returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_player public.players%rowtype;
  v_quest public.quests%rowtype;
  v_location public.locations%rowtype;
  v_qr public.qr_codes%rowtype;
  v_distance double precision;
  v_completed_count integer;
  v_phase_count integer;
  v_completion_id uuid;
  v_xp_total integer;
begin
  if p_auth_subject is null or p_quest_id is null or p_qr_payload is null
     or length(p_qr_payload) = 0 or length(p_qr_payload) > 2048 then
    return jsonb_build_object('ok',false,'code','invalid_request');
  end if;
  if p_lat is null or p_lon is null or p_lat not between -90 and 90 or p_lon not between -180 and 180 then
    return jsonb_build_object('ok',false,'code','invalid_gps');
  end if;

  insert into public.players(auth_provider,auth_subject)
  values ('supabase',p_auth_subject)
  on conflict (auth_provider,auth_subject) do update set updated_at=now()
  returning * into v_player;
  if not v_player.is_active then
    return jsonb_build_object('ok',false,'code','player_inactive');
  end if;

  select * into v_quest from public.quests
  where id=p_quest_id and is_active=true;
  if not found then return jsonb_build_object('ok',false,'code','quest_not_found'); end if;

  -- A phase is unlocked only after every quest in all earlier phases is complete.
  select count(*) into v_completed_count
  from public.quests q
  where q.is_active=true and q.phase_id < v_quest.phase_id
    and not exists (
      select 1 from public.quest_completions c
      where c.player_id=v_player.id and c.quest_id=q.id
    );
  if v_completed_count > 0 then
    return jsonb_build_object('ok',false,'code','phase_locked');
  end if;

  if exists(select 1 from public.quest_completions where player_id=v_player.id and quest_id=p_quest_id) then
    return jsonb_build_object('ok',false,'code','already_completed');
  end if;

  select * into v_location from public.locations
  where id=v_quest.location_id and is_active=true;
  select * into v_qr from public.qr_codes
  where location_id=v_quest.location_id
    and payload_sha256=encode(digest(p_qr_payload,'sha256'),'hex')
    and is_active=true
  limit 1;
  if not found then return jsonb_build_object('ok',false,'code','qr_not_recognized'); end if;

  v_distance := 6371000 * 2 * asin(sqrt(
    power(sin(radians(p_lat-v_quest.target_latitude)/2),2) +
    cos(radians(v_quest.target_latitude))*cos(radians(p_lat))*
    power(sin(radians(p_lon-v_quest.target_longitude)/2),2)
  ));
  if v_distance > least(v_quest.geofence_radius_meters,v_qr.radius_meters) then
    return jsonb_build_object('ok',false,'code','outside_radius',
      'distance_meters',round(v_distance)::integer,
      'radius_meters',least(v_quest.geofence_radius_meters,v_qr.radius_meters));
  end if;

  insert into public.quest_completions(player_id,quest_id,location_id,qr_code_id,xp_awarded,distance_meters)
  values(v_player.id,v_quest.id,v_location.id,v_qr.id,v_quest.xp_reward,v_distance)
  returning id into v_completion_id;

  insert into public.xp_ledger(player_id,amount,event_type,event_key,quest_completion_id,metadata)
  values(v_player.id,v_quest.xp_reward,'quest_completion','quest:'||v_player.id::text||':'||v_quest.id,
         v_completion_id,jsonb_build_object('quest_id',v_quest.id,'phase_id',v_quest.phase_id));

  if v_quest.reward_key is not null then
    insert into public.player_rewards(player_id,reward_id,source_completion_id)
    values(v_player.id,v_quest.reward_key,v_completion_id)
    on conflict(player_id,reward_id) do nothing;
  end if;

  select coalesce(sum(amount),0)::integer into v_xp_total
  from public.xp_ledger where player_id=v_player.id;
  select count(*) into v_phase_count
  from public.quests q
  where q.phase_id=v_quest.phase_id and q.is_active=true
    and exists(select 1 from public.quest_completions c where c.player_id=v_player.id and c.quest_id=q.id);

  return jsonb_build_object(
    'ok',true,'code','completed','quest_id',v_quest.id,
    'xp_awarded',v_quest.xp_reward,'xp_total',v_xp_total,
    'level',floor(v_xp_total/500.0)::integer+1,
    'phase_id',v_quest.phase_id,'phase_completed',
    v_phase_count=(select count(*) from public.quests where phase_id=v_quest.phase_id and is_active=true),
    'distance_meters',round(v_distance)::integer
  );
exception when unique_violation then
  return jsonb_build_object('ok',false,'code','already_completed');
end;
$$;

revoke all on function public.complete_tuzla_quest(uuid,text,text,double precision,double precision) from public;
