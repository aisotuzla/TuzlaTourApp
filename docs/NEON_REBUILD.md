# Tuzla Tour App — NeonDB rebuild foundation

## Scope decision

This branch starts the new application data layer from zero. The only legacy domain data carried forward is the tourist location catalogue and QR-to-location structure.

**Not migrated:** Supabase Auth/users, profiles, quest completions, XP, achievements, leaderboards, rewards, admin roles, verification history, or legacy RPC functions. Those product features will be designed as new modules.

## Architecture

- React/Vite remains the browser application.
- Vercel Functions under `api/` are the only application entry point to Neon.
- Neon Postgres is the new system of record.
- `DATABASE_URL` is server-only. Never name it `VITE_DATABASE_URL` and never expose it through Vite `define`.
- The migration creates `locations` and `qr_codes` only.
- `scripts/seed-neon-locations.mjs` imports the current `public/maps/poi.geojson` file. It is safe to rerun (upsert by location id).
- QR payloads are stored as SHA-256 hashes. Provision each physical QR payload by hashing it with SHA-256 and inserting the hash plus the matching location id into `qr_codes`. Do not commit raw QR secrets.

## Neon setup

1. Create a Neon project and database.
2. In Neon SQL Editor, run `supabase/migrations/20261212000100_neon_locations_qr_schema.sql`. The file path is retained for repository continuity; this is a Neon migration, not a Supabase dependency.
3. Copy the Neon pooled connection string into Vercel Project → Settings → Environment Variables as `DATABASE_URL` for Production, Preview and Development as appropriate.
4. Run the seed script from a trusted local environment with the same connection string:
   `node --env-file=.env.local scripts/seed-neon-locations.mjs`
   The local `.env.local` must contain `DATABASE_URL=...` and must never be committed.
5. Deploy the Vercel project from branch `AR-DISMATAL-neon-migration` while the rebuild is developed. Do not point Production at this branch until the new frontend replaces legacy Supabase-dependent screens.

## API

- `GET /api/locations` — public active location list.
- `GET /api/locations?id=...` — one location.
- `GET /api/locations?category=culture` — category filter.
- `POST /api/qr/verify` — body: `{ "payload": "...", "latitude": 44.5, "longitude": 18.6 }`. Resolves a registered QR hash or a legacy coordinate-encoded QR, then checks the device is within the location geofence.

QR verification currently confirms location only. It does not create a player, award XP, complete a quest, or issue a reward. Those workflows are intentionally future modules.

## Deployment safety

The existing frontend still imports Supabase and its Quest dashboard still calls Supabase RPCs. This commit does not falsely claim the old app has been fully converted. Keep the current Production deployment on its working branch until the new application screens and replacement APIs are ready. Do not remove Supabase packages or environment variables until all legacy imports are retired and the clean rebuild passes.
