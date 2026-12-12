# Tuzla Tour App — NeonDB rebuild foundation

## Scope decision

This branch rebuilds the game data layer in Neon while retaining Supabase Auth as the identity provider during transition. The tourist location catalogue and original QR-to-location associations are preserved. Player profiles, quest phases, completions, XP, rewards and admin roles are new Neon modules.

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
- `POST /api/qr/verify` — body includes the raw QR payload and device coordinates. Resolves only a registered QR hash and applies the QR record's configured GPS radius.
- `POST /api/qr/verify` — standalone registered QR lookup and GPS check.
- `GET /api/quests` — returns the 12 active quests grouped into four phases with location coordinates and media metadata.
- `POST /api/quests/complete` — requires `Authorization: Bearer <Supabase access token>` and a quest ID, raw scanned QR text and device coordinates. The server validates the Supabase session, registered QR hash, quest/location association, phase order and 20m geofence before atomically recording completion and XP.
- `GET /api/player/progress` — requires the same bearer token and returns the authenticated player's XP, level, completed quests and rewards.

Supabase remains the identity provider during this transition only. Player records and all game state are stored in Neon; passwords and access tokens are never copied into Neon.

## Deployment safety

The existing account UI still uses Supabase Auth for guest sessions and email accounts. Quest completion has been switched from the legacy Supabase RPC to the authenticated Neon API. The player dashboard now reads progress from `/api/player/progress`; Supabase remains only for session creation, email account management and sign-out. Supabase can be retired after an alternative identity provider is installed and the remaining account UI is migrated.


## Walking to Health step-counter persistence

Apply `database/neon/003_player_step_stats.sql` in the Neon SQL Editor after migrations 001 and 002. This creates `public.player_step_stats`, keyed to the Neon player record.

The existing step counter continues to calculate steps, distance and estimated calories separately for each of the four Quest phases. Device/PWA storage remains the offline cache; authenticated sessions restore saved values from `GET /api/player/steps` and write updates to `PUT /api/player/steps`. The API validates the Supabase identity and writes only to Neon. No step XP, milestone reward or discount redemption is granted by this migration; rewards are deliberately deferred.
