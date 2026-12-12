-- NeonDB baseline for the rebuilt Tuzla Tour App.
-- Only the reusable location and QR-code catalogue is migrated from the legacy app.
-- Player accounts, Quest progress, XP, rewards and dashboards are intentionally NOT migrated.

create extension if not exists pgcrypto;

create table if not exists public.locations (
  id text primary key,
  slug text not null unique,
  name text not null,
  name_bs text,
  category text not null default 'other',
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  image_path text,
  marker_image_path text,
  properties jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists locations_category_active_idx
  on public.locations(category, is_active);
create index if not exists locations_name_idx
  on public.locations using gin (to_tsvector('simple', name));

create table if not exists public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  location_id text not null references public.locations(id) on delete cascade,
  label text,
  payload_sha256 text not null unique
    check (payload_sha256 ~ '^[a-f0-9]{64}$'),
  gps_required boolean not null default true,
  radius_meters integer not null default 20
    check (radius_meters between 1 and 1000),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists qr_codes_location_active_idx
  on public.qr_codes(location_id, is_active);

comment on table public.locations is
  'Canonical public tourist POI catalogue migrated from the legacy GeoJSON data.';
comment on table public.qr_codes is
  'QR payload hashes mapped to locations. Raw QR payloads are never stored.';

-- No public table grants are added here. Vercel API routes access Neon server-side
-- using DATABASE_URL; the browser must never connect directly to Neon.
