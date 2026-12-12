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
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  xp_reward integer not null default 100 check (xp_reward >= 0),
  sort_order smallint not null,
  geofence_radius_meters integer not null default 20 check (geofence_radius_meters between 1 and 1000),
  reward_key text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists quests_phase_order_idx on public.quests(phase_id, sort_order) where is_active;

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

insert into public.quests (id,phase_id,location_id,title,description,xp_reward,sort_order,reward_key) values
('trg_slobode',1,'freedom-square','{"en":"Freedom Square","bs":"Trg slobode"}','{"en":"The largest city square in Bosnia and Herzegovina, centered around the landmark fountain.","bs":"Najveći gradski trg u Bosni i Hercegovini, sa prepoznatljivom centralnom fontanom."}',100,1,null),
('stara_cesma',1,'drinking-fountain','{"en":"Old Town Fountain","bs":"Stara česma"}','{"en":"Historic stone public fountain dating back to the late 19th century.","bs":"Historijska kamena javna česma iz kasnog 19. stoljeća."}',100,2,null),
('kapija',1,'kapija','{"en":"Kapija Memorial","bs":"Memorijal Kapija"}','{"en":"Memorial honoring the young people killed on 25 May 1995.","bs":"Spomenik mladima stradalim 25. maja 1995. godine."}',100,3,null),
('mesa_selimovic',1,'mesa-selimovic','{"en":"Meša Selimović Monument","bs":"Spomenik Meši Selimoviću"}','{"en":"Monument to Tuzla-born writer Meša Selimović and painter Ismet Mujezinović.","bs":"Spomenik tuzlanskom književniku Meši Selimoviću i slikaru Ismetu Mujezinoviću."}',100,4,null),
('tvrtko_park',2,'king-tvrtko-i','{"en":"King Tvrtko Park","bs":"Park kralja Tvrtka"}','{"en":"Monument of the first King of Bosnia, Tvrtko I Kotromanić.","bs":"Spomenik prvom bosanskom kralju Tvrtku I Kotromaniću."}',100,1,'tvrtko_scratch_card'),
('palacinkara',2,'panckaces-house-bagi','{"en":"Bagi Crêperie","bs":"Palačinkara kod Bagija"}','{"en":"Local sweet gastronomy destination in the pedestrian core.","bs":"Poznata lokalna gastronomska destinacija u pješačkoj zoni."}',100,2,null),
('salt_square',2,'salt-square','{"en":"Salt Square","bs":"Soni trg"}','{"en":"Archaeological square celebrating Tuzla’s salt-extraction heritage.","bs":"Arheološki trg posvećen tuzlanskoj tradiciji eksploatacije soli."}',100,3,null),
('panonika',3,'pannonian-lakes','{"en":"Pannonian Salt Lakes","bs":"Panonska jezera"}','{"en":"Salt lakes in the city center with mineral water and pebble beaches.","bs":"Slana jezera u centru grada sa mineralnom vodom i šljunčanim plažama."}',100,1,null),
('slapovi',3,'slapovi','{"en":"Saline Waterfalls","bs":"Slani slapovi"}','{"en":"Therapeutic saline waterfalls within the Pannonian complex.","bs":"Slani slapovi u sklopu kompleksa Panonika."}',100,2,null),
('slana_banja',3,'slana-banja','{"en":"Slana Banja Park","bs":"Park Slana Banja"}','{"en":"Forested memorial park with walking avenues and viewpoints.","bs":"Šumski memorijalni park sa šetalištima i vidikovcima."}',100,3,null),
('atelje_ismet',3,'atelje-ismet-mujezinovic','{"en":"Atelier Ismet Mujezinović","bs":"Atelje Ismet Mujezinović"}','{"en":"Preserved studio and gallery of a major Bosnian artist.","bs":"Sačuvani atelje i galerija jednog od najznačajnijih bh. umjetnika."}',100,4,null),
('bingo_city_centar',4,'bingo-city-center','{"en":"Bingo City Center","bs":"Bingo City Centar"}','{"en":"Modern retail, cinema and gathering hub marking the quest finale.","bs":"Savremeni trgovački, kino i društveni centar koji označava finale potrage."}',100,1,'grand_finale_badge')
on conflict (id) do update set phase_id=excluded.phase_id,location_id=excluded.location_id,title=excluded.title,description=excluded.description,xp_reward=excluded.xp_reward,sort_order=excluded.sort_order,reward_key=excluded.reward_key;

insert into public.reward_catalog (id,title,description,reward_type,phase_id) values
('tvrtko_scratch_card','{"en":"King Tvrtko Scratch Card","bs":"Grebalica kralja Tvrtka"}','{"en":"Digital scratch-card reward unlocked at King Tvrtko Park.","bs":"Digitalna grebalica koja se otključava u Parku kralja Tvrtka."}','digital',2),
('grand_finale_badge','{"en":"Grand Finale Master Badge","bs":"Značka pobjednika Slanog Grada"}','{"en":"Final Tuzla Quest completion badge.","bs":"Završna značka za kompletiran Tuzla Quest."}','badge',4)
on conflict (id) do update set title=excluded.title,description=excluded.description,reward_type=excluded.reward_type,phase_id=excluded.phase_id;

-- Application tables are server-only. Do not grant anon/authenticated access.
