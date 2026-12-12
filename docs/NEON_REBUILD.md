# Tuzla Tour App — NeonDB rebuild foundation

## Scope decision

This branch starts the new application data layer from zero. The only legacy domain data carried forward is the tourist location catalogue and QR-to-location structure.

**Not migrated:** Supabase Auth/users, profiles, quest completions, XP, achievements, leaderboards, rewards, admin roles, verification history, or legacy RPC functions. Those product features will be designed as new modules.

## Architecture

- React/Vite remains the browser application.
- Vercel Functions under `api/` are the only application entry point to Neon.
- Neon Postgres is the new system of record.
- `DATABASE_URL` is server-only. Never name it `VITE_DATABASE_URL` and never expose it through Vite `define`.
- The migrations create the preserved `locations` and `qr_codes` catalogue plus the new player, four-phase Quest, completion, XP ledger, reward and admin-role model. The new Quest catalogue is seeded from the canonical 12-POI design in `QUEST_GAME_MANUAL.md` and linked to the preserved location IDs.
- `scripts/seed-neon-locations.mjs` imports the current `public/maps/poi.geojson` file. It is safe to rerun (upsert by location id).
- QR payloads are stored as SHA-256 hashes. `scripts/seed-neon-qr-codes.mjs` provisions the 13 original QR image references as 12 unique URL hashes (the two Panonika images share one URL). The script verifies all referenced locations exist before writing. Raw QR URLs are not stored in Neon.

## Neon setup

1. Create a Neon project and database.
2. In Neon SQL Editor, run `database/neon/001_locations_qr_schema.sql`, then `database/neon/002_player_quest_core.sql`. The second migration creates the 12 canonical quests in four gated phases, 100 XP per location, an immutable XP ledger, player rewards, and an atomic server-side completion function.
3. Copy the Neon pooled connection string into Vercel Project → Settings → Environment Variables as `DATABASE_URL` for Production, Preview and Development as appropriate.
4. Run the seed script from a trusted local environment with the same connection string:
   `npm run db:seed:neon`
5. Import the original Quest QR codes:
   `npm run db:seed:neon:qr`
   The local `.env.local` must contain `DATABASE_URL=...` and must never be committed.
6. Deploy the Vercel project from branch `AR-DISMATAL-neon-migration` while the rebuild is developed. Do not point Production at this branch until the new frontend replaces legacy Supabase-dependent screens.

## API

- `GET /api/locations` — public active location list.
- `GET /api/locations?id=...` — one location.
- `GET /api/locations?category=culture` — category filter.
- `POST /api/qr/verify` — body: `{ "payload": "...", "latitude": 44.5, "longitude": 18.6 }`. Resolves only a registered QR hash. GPS coordinates are required only when that QR record has `gps_required = true`, and are checked against its configured radius.

- `POST /api/qr/verify` — standalone registered QR lookup and GPS check.
- `GET /api/quests` — returns the 12 active quests grouped into four phases with location coordinates and media metadata.
- `POST /api/quests/complete` — requires `Authorization: Bearer <Supabase access token>` and a quest ID, raw scanned QR text and device coordinates. The server validates the Supabase session, registered QR hash, quest/location association, phase order and 20m geofence before atomically recording completion and XP.
- `GET /api/player/progress` — requires the same bearer token and returns the authenticated player's XP, level, completed quests and rewards.

Supabase remains the identity provider during this transition only. Player records and all game state are stored in Neon; passwords and access tokens are never copied into Neon.

## Deployment safety

The existing account UI still uses Supabase Auth for guest sessions and email accounts. Quest completion has been switched from the legacy Supabase RPC to the authenticated Neon API. The existing dashboard still contains legacy Supabase reads and must be migrated to `/api/player/progress` before Supabase can be retired.
