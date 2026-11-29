# Tuzla Tour Guide — Project Documentation

**Version:** 1.0.0 · **Platform:** Web (PWA) + Android (Capacitor) · **License:** see [LICENSE](../LICENSE)

Tuzla Tour Guide is a multilingual travel companion for **Tuzla, Bosnia and Herzegovina**. It combines an interactive offline-capable map, GPS navigation, camera-based AR guidance, a QR-code quest game, audio guides, city information (history, food, accommodation, transport), and trip-planning tools in a single React Progressive Web App, wrapped for Android with Capacitor.

- **Web app:** https://tuzlatour.vercel.app
- **Contact:** aiso_tuzla@proton.me
- **Related documents:** [Privacy Policy](../PRIVACY_POLICY.md) · [Cookie Policy](../COOKIE_POLICY.md) · [Quest Manual](../QUEST_GAME_MANUAL.md) · [README](../README.md)

---

## 1. Key Features

| Feature | Description |
| --- | --- |
| Interactive map | MapLibre GL JS with PMTiles vector tiles; offline tile storage via `@makina-corpus/maplibre-offline-pmtiles`. |
| GPS navigation | Live device positioning with a shared singleton watcher, position smoothing, distance/bearing to POIs. |
| Tuzla Quest | 12 POIs in 4 phases; QR scanning unlocks rewards; completion is verified server-side via a Supabase RPC (`complete_tuzla_quest`) using an anonymous guest session. |
| AR guide | Camera view with orientation cues and a draggable/resizable split view above the map. |
| Audio guides | Pre-recorded MP3 narration per POI (no runtime TTS), with a global audio control bar. |
| City info | History, food & dining, accommodation, transportation, practical info, FAQ/contact. |
| Trip tools | Task manager with itineraries, three-day plan, sticky notes, event calendar view. |
| Multilingual | Bosnian, English, German, Turkish. |
| Geofencing | Vibration + auto-open of the Kulin Ban Charter when within ~20 m of the stone tablet. |
| PWA | Installable, offline app shell, Workbox runtime caching, update prompt. |
| Analytics | Vercel Analytics + Speed Insights, loaded only after cookie consent. |

---

## 2. Technology Stack

| Area | Technology |
| --- | --- |
| UI | React 18.3, TypeScript 5.8 (strict) |
| Build | Vite 6, `@vitejs/plugin-react` |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`), custom CSS in `index.css` |
| Routing | react-router-dom 7 |
| State | React Context (`GlobalAppContext`, `AudioGuideContext`, `ImageContext`) + TanStack React Query |
| Maps | MapLibre GL JS 5, PMTiles 4, maplibre-offline-pmtiles |
| Camera / QR | html5-qrcode, Capacitor Camera |
| Location | Browser Geolocation + Capacitor Geolocation |
| Backend | Supabase (Auth anonymous sessions, Postgres + PostGIS, RPC quest verification) |
| Push | Firebase Cloud Messaging (service worker) + Capacitor Push Notifications |
| PWA | vite-plugin-pwa (Workbox `generateSW`) |
| Mobile | Capacitor 8 (Android project in `android/`) |
| Hosting | Vercel (SPA rewrites + `/api` passthrough in `vercel.json`) |

---

## 3. Repository Layout

```
├── App.tsx                 # Root component: providers, router, layout, quest RPC
├── index.html              # Shell, SEO/OG/JSON-LD metadata, fonts
├── index.tsx               # Entry point
├── components/             # 30+ feature components (lazy-loaded routes)
├── contexts/               # GlobalAppContext, AudioGuideContext
├── hooks/                  # Geolocation watcher, geofence notifications, draggable popups, network
├── lib/                    # Supabase client, database types, anonymous player session
├── utils/                  # Map/tiles, QR matching, GPS smoothing, TTS/audio, routing keys, POI layers
├── constants/questData.ts  # 12 quest POIs (server keys, QR payloads, coordinates)
├── constants.tsx           # City content data (POIs, history, food, hotels)
├── types/                  # Shared TypeScript types, local event types
├── public/                 # Static assets (~61 MB: gallery, audio, PMTiles map, pannellum viewer)
├── android/                # Capacitor Android project
├── archive/                # Archived AR components and events API (excluded from build; NOT from tsc)
├── docs/                   # This documentation, events API security notes
├── scripts/                # Capacitor gradle fix helper, icon generation
├── vite.config.ts          # Vite + PWA + Workbox + chunking config
└── vercel.json             # SPA rewrites, asset headers
```

---

## 4. Getting Started

**Requirements:** Node.js 24.6.x (`engines` in `package.json`), npm.

```bash
git clone https://github.com/aisotuzla/TuzlaTourApp.git
cd TuzlaTourApp
npm install
npm run dev        # dev server on http://localhost:3000 (HTTPS via basic-ssl)
npm run build      # production build to dist/
npm run preview    # preview the production build
```

### Environment variables

Create `.env.local` (see `vite.config.ts` for the exact consumption points). All are optional at build time — the config currently carries fallbacks, but production deployments should set them explicitly:

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (anon) key — safe in browser only with RLS enabled |
| `VITE_SUPABASE_PROJECT_ID` | Supabase project ref |
| `VITE_GEOAPIFY_ROUTING_API` | Geoapify key for routing |
| `VITE_GEOAPIFY_GEOCODING_API` / `VITE_GEOAPIFY_MAP_TILES_API` / `VITE_GEOAPIFY_STATIC_API` | Other Geoapify services |
| `VITE_GEMINI_API_KEY` | Reserved for experimental AI features (unused in production code paths) |

> **Never** place a Supabase service-role key, database password, admin token, or any server credential in a `VITE_*` variable. Everything prefixed `VITE_` is embedded in the public JS bundle.

### Android

```bash
npm run sync:android   # npm run build && npx cap sync android (runs gradle fix post-sync)
npx cap open android
```

Camera, geolocation, and notification behaviour must be verified on a physical device.

---

## 5. Architecture Notes

### Data flow
- **Content** (POIs, history, food, hotels, quest POIs) is compiled into the bundle from `constants.tsx`, `constants/questData.ts`, `tuzlaHotelData.ts`, and `utils/cityGuideData.ts`. Events are stored locally (`types/localEvents.ts`) — the external events API/database was archived.
- **Quest progress** is server-authoritative: scanning a QR resolves to a quest target (`utils/qrMatcher.ts`), then `complete_tuzla_quest` RPC validates player, QR payload, GPS coordinates and accuracy inside Supabase, awarding XP transactionally. The local `unlockedRewards` list in `GlobalAppContext` is a display cache persisted to Capacitor Preferences.
- **Player identity** uses Supabase anonymous auth; a single shared guest sign-in is coordinated in `lib/playerSession.ts` to avoid competing sessions.

### Maps & offline
- `utils/pmtilesProtocol.ts` registers the PMTiles/offline protocol as a singleton before any map loads; `utils/offlineMapStyle.ts` and `src/maps/` hold the offline vector style and sprite; `public/maps/tuzla.pmtiles` is the local tile archive.
- The Workbox service worker precaches the app shell and runtime-caches map tiles, images, fonts, and JSON data with separate cache names and expirations.

### Performance design already in place
- Route-level code splitting (`React.lazy`) for all heavy pages; manual vendor chunks for React, MapLibre, and html5-qrcode.
- Shared singleton geolocation watcher so multiple consumers don't each open a GPS watch.
- Consent-gated analytics; preconnect/preload hints in `index.html`.

---

## 6. Deployment

### Vercel (web)
- Framework preset: Vite; build `npm run build`; output `dist/`.
- `vercel.json` rewrites all non-file, non-`/api` routes to `/index.html` (SPA fallback) and sets MIME headers for video assets.
- Set environment variables in the Vercel project settings; redeploy after changing them.

### Capacitor (Android)
- `appId: com.tuzlatourguide`; web assets are copied from `dist/`.
- `scripts/fix-capacitor-gradle.mjs` patches the Gradle config after each sync (`postsync:android`).

### PWA
- Manifest is generated by `vite-plugin-pwa` from `vite.config.ts` (icons in `resources/`).
- Service worker updates are user-prompted (`registerType: 'prompt'`, `ReloadPrompt` component).

---

## 7. Security Notes

- **Supabase:** only the publishable key is used client-side; quest completion relies on a database RPC with server-side validation and RLS. Do not disable RLS on `profiles`, `quests`, or `quest_completions`.
- **Geoapify keys** are resolved via `utils/geoapifyKeys.ts` with env-var priority. Keys embedded in a browser bundle are inherently public — restrict them by HTTP referrer in the Geoapify dashboard and set quotas.
- **Firebase** web config in `public/firebase-messaging-sw.js` is public by design (Firebase client config is not a secret); secure rules live server-side.
- **Events API:** the serverless events routes were archived (`archive/events-external/`); the historical admin-token setup is documented in `docs/EVENTS_API_SECURITY.md` and remains applicable if the API is restored.

---

## 8. Known Issues & Technical Debt (as of this review)

1. **`/quest` route crash:** `components/MapQuestView.tsx:703` renders `<ARGuide>`, which is no longer defined (the component was moved to `archive/`). The AR split view fails at runtime; the error is caught by the ErrorBoundary. *Priority: P0.*
2. **`npx tsc --noEmit` fails** because `archive/` is inside tsconfig's include scope and legacy files there reference deleted modules. Add `archive` to `tsconfig.json` `exclude` and wire a `typecheck` script into CI. *Priority: P0.*
3. **Duplicate Supabase client:** `lib/supabaseClient.ts` and `lib/supabaseclient.ts` are identical files differing only in filename casing — a real hazard on case-insensitive filesystems. Keep one, delete the other. *Priority: P0.*
4. **Dead code:** `PlayerDashboard.tsx` (lazy-imported but never rendered — ~47 kB chunk), `QrScannerModal` usage audit, battery-saver chain (`BatterySaverToggle`, `useBatterySaver`, `batterySaverConfig`, `BATTERY_SAVER_FEATURE.md`), `NavigationHud`, `PinchZoomContainer`, `AppFaqAndContact`, `types/index.ts`, `utils/questRuntimePolicy.ts`, and `lib/supabaseclient.ts`.
5. **Unused dependencies:** `firebase` (the SW uses CDN compat scripts), `glob`, `edge-tts` ×3 packages, `maplibregl-minimap`, `pannellum` (npm — a vendored copy ships in `public/`), `react-camera-pro`, `@emotion/is-prop-valid`, `@types/mapbox-gl`. Also `vite-pwa`/`vite-plugin-node-polyfills` sit in `dependencies` instead of `devDependencies`.
6. **Precache weight:** the PWA precache is ~5.2 MB and the entry chunk ~683 kB (205 kB gzip) — mostly `constants.tsx` content data. Convert content to JSON, split it per feature, and tighten `globPatterns`.
7. **No CI, no tests, no linter:** there are no GitHub Actions workflows, unit/E2E tests, or ESLint/Prettier configs. Comparable open-source guides (e.g. AudioGuideKit player-react, SmartCompanion) ship Playwright E2E tests and docs sites.
8. **JSON-LD `aggregateRating`** in `index.html` declares a 4.6/5 rating with 847 votes that does not correspond to verifiable review data — a Google structured-data policy risk.
9. **Obfuscated API key fallback** in `utils/geoapifyKeys.ts` deliberately splits a key to evade secret scanners — remove the hardcoded fallback and rely on env vars.

---

## 9. Maintenance Guide

- **Adding a quest POI:** edit `constants/questData.ts` (id, coordinates, QR payload, audio), seed the matching row in Supabase, and update `QUEST_GAME_MANUAL.md`.
- **Adding content sections:** data lives in `constants.tsx` / `utils/cityGuideData.ts`; components in `components/` consume them via props or `GlobalAppContext`.
- **Translations:** UI strings are inline `lang === 'bs' ? … : …` conditionals; a central i18n dictionary is a recommended refactor.
- **Before a PR:** run `npm run build`, and (once wired) `npx tsc --noEmit`; test camera/location/offline behaviour on a real device when affected.
- **Housekeeping:** keep `archive/` excluded from tsconfig, do not commit `dev-dist/`, and check `git status` before committing generated files.
