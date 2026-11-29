# Tuzla Tour Guide — Projektna dokumentacija

**Verzija:** 1.0.0 · **Platforma:** Web (PWA) + Android (Capacitor) · **Licenca:** vidi [LICENSE](../LICENSE)

Tuzla Tour Guide je višejezični turistički saputnik za istraživanje **Tuzle, Bosna i Hercegovina**. Aplikacija objedinjuje interaktivnu kartu koja radi i offline, GPS navigaciju, AR vodiča preko kamere, igru istraživanja s QR kodovima, audio vodiče, informacije o gradu (historija, hrana, smještaj, transport) i alate za planiranje putovanja — sve u jednoj React Progressive Web App aplikaciji, omotanoj za Android pomoću Capacitora.

- **Web-aplikacija:** https://tuzlatour.vercel.app
- **Kontakt:** aiso_tuzla@proton.me
- **Povezani dokumenti:** [Politika privatnosti](../PRIVACY_POLICY.md) · [Politika kolačića](../COOKIE_POLICY.md) · [Priručnik za Quest](../QUEST_GAME_MANUAL.md) · [README](../README.md)
- **Engleska verzija:** [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)

---

## 1. Ključne funkcije

| Funkcija | Opis |
| --- | --- |
| Interaktivna karta | MapLibre GL JS s PMTiles vektorskim pločicama; offline pohrana pločica putem `@makina-corpus/maplibre-offline-pmtiles`. |
| GPS navigacija | Praćenje lokacije u stvarnom vremenu kroz zajednički singleton watcher, izglađivanje pozicije, udaljenost/smjer do POI-ja. |
| Tuzla Quest | 12 POI-ja u 4 faze; skeniranje QR kodova otključava nagrade; završetak se provjerava na serveru kroz Supabase RPC (`complete_tuzla_quest`) s anonimnom gostujućom sesijom. |
| AR vodič | Prikaz preko kamere s orijentacijskim elementima i povlačivim/promjenjivim split prikazom iznad karte. |
| Audio vodiči | Unaprijed snimljena MP3 naracija za svaki POI (bez TTS-a u hodu), s globalnom audio kontrolnom trakom. |
| Informacije o gradu | Historija, hrana i piće, smještaj, transport, praktične informacije, FAQ/kontakt. |
| Alati za putovanje | Upravitelj zadataka s itinererima, trodnevni plan, ljepljive bilješke, kalendar događaja. |
| Više jezika | Bosanski, engleski, njemački, turski. |
| Geofencing | Vibracija + automatsko otvaranje Povelje Kulina bana na ~20 m od kamene ploče. |
| PWA | Instalabilna, offline app shell, Workbox keširanje, prompt za ažuriranje. |
| Analitika | Vercel Analytics + Speed Insights, učitavaju se tek nakon pristanka na kolačiće. |

---

## 2. Tehnološki stack

| Oblast | Tehnologija |
| --- | --- |
| UI | React 18.3, TypeScript 5.8 (strict) |
| Build | Vite 6, `@vitejs/plugin-react` |
| Stil | Tailwind CSS 4 (`@tailwindcss/vite`), prilagođeni CSS u `index.css` |
| Rute | react-router-dom 7 |
| Stanje | React Context (`GlobalAppContext`, `AudioGuideContext`, `ImageContext`) + TanStack React Query |
| Karte | MapLibre GL JS 5, PMTiles 4, maplibre-offline-pmtiles |
| Kamera / QR | html5-qrcode, Capacitor Camera |
| Lokacija | Browser Geolocation + Capacitor Geolocation |
| Backend | Supabase (anonimne Auth sesije, Postgres + PostGIS, RPC provjera questa) |
| Push | Firebase Cloud Messaging (service worker) + Capacitor Push Notifications |
| PWA | vite-plugin-pwa (Workbox `generateSW`) |
| Mobilno | Capacitor 8 (Android projekat u `android/`) |
| Hosting | Vercel (SPA rewrites + `/api` u `vercel.json`) |

---

## 3. Struktura repozitorija

```
├── App.tsx                 # Korijenska komponenta: provideri, router, layout, quest RPC
├── index.html              # Shell, SEO/OG/JSON-LD metapodaci, fontovi
├── index.tsx               # Ulazna tačka
├── components/             # 30+ komponenti (lazy učitane rute)
├── contexts/               # GlobalAppContext, AudioGuideContext
├── hooks/                  # GPS watcher, geofence notifikacije, povlačivi popupi, mreža
├── lib/                    # Supabase klijent, tipovi baze, anonimna sesija igrača
├── utils/                  # Karte/pločice, QR matching, GPS smoothing, audio, ključevi, POI slojevi
├── constants/questData.ts  # 12 quest POI-ja (server ključevi, QR payloadi, koordinate)
├── constants.tsx           # Sadržaj grada (POI-jevi, historija, hrana, hoteli)
├── types/                  # Zajednički TypeScript tipovi, tipovi lokalnih događaja
├── public/                 # Statički resursi (~61 MB: galerija, audio, PMTiles karta, pannellum)
├── android/                # Capacitor Android projekat
├── archive/                # Arhivirane AR komponente i events API (van builda; NIJE van tsc)
├── docs/                   # Ova dokumentacija, sigurnosne napomene events API-ja
├── scripts/                # Capacitor gradle fix pomoćnik, generisanje ikona
├── vite.config.ts          # Vite + PWA + Workbox + chunking konfiguracija
└── vercel.json             # SPA rewrites, headeri resursa
```

---

## 4. Prvi koraci

**Zahtjevi:** Node.js 24.6.x (`engines` u `package.json`), npm.

```bash
git clone https://github.com/aisotuzla/TuzlaTourApp.git
cd TuzlaTourApp
npm install
npm run dev        # dev server na http://localhost:3000 (HTTPS preko basic-ssl)
npm run build      # produkcijski build u dist/
npm run preview    # pregled produkcijskog builda
```

### Varijable okruženja

Kreirajte `.env.local` (tačne točke korištenja vidi u `vite.config.ts`). Sve su opcionalne u trenutku builda — konfiguracija trenutno ima rezervne vrijednosti, ali produkcijska okruženja treba da ih postave eksplicitno:

| Varijabla | Namjena |
| --- | --- |
| `VITE_SUPABASE_URL` | URL Supabase projekta |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (anon) ključ — siguran u pregledniku samo uz uključen RLS |
| `VITE_SUPABASE_PROJECT_ID` | Supabase projekat ref |
| `VITE_GEOAPIFY_ROUTING_API` | Geoapify ključ za rutiranje |
| `VITE_GEOAPIFY_GEOCODING_API` / `VITE_GEOAPIFY_MAP_TILES_API` / `VITE_GEOAPIFY_STATIC_API` | Ostale Geoapify usluge |
| `VITE_GEMINI_API_KEY` | Rezervisano za eksperimentalne AI funkcije (ne koristi se u produkcijskim putevima) |

> **Nikada** ne stavljajte Supabase service-role ključ, lozinku baze, admin token ili bilo koji serverski kredencijal u `VITE_*` varijablu. Sve s prefiksom `VITE_` ugrađuje se u javni JS bundle.

### Android

```bash
npm run sync:android   # npm run build && npx cap sync android (pokreće gradle fix)
npx cap open android
```

Ponašanje kamere, geolokacije i notifikacija obavezno testirati na fizičkom uređaju.

---

## 5. Arhitektonske napomene

### Tok podataka
- **Sadržaj** (POI-jevi, historija, hrana, hoteli, quest POI-jevi) kompajlira se u bundle iz `constants.tsx`, `constants/questData.ts`, `tuzlaHotelData.ts` i `utils/cityGuideData.ts`. Događaji se čuvaju lokalno (`types/localEvents.ts`) — vanjski events API/baza je arhiviran.
- **Quest napredak** je server-autoritativan: skenirani QR se povezuje s quest ciljem (`utils/qrMatcher.ts`), zatim RPC `complete_tuzla_quest` validira igrača, QR payload, GPS koordinate i tačnost unutar Supabasea i transakcijski dodjeljuje XP. Lokalni spisak `unlockedRewards` u `GlobalAppContext` je prikazni keš koji se čuva u Capacitor Preferences.
- **Identitet igrača** koristi Supabase anonimni auth; jedan zajednički gostujući login koordinira se u `lib/playerSession.ts` da ne bi nastajale konkurentske sesije.

### Karte i offline
- `utils/pmtilesProtocol.ts` registruje PMTiles/offline protokol kao singleton prije učitavanja bilo koje karte; `utils/offlineMapStyle.ts` i `src/maps/` sadrže offline vektorski stil i sprite; `public/maps/tuzla.pmtiles` je lokalna arhiva pločica.
- Workbox service worker prekešira app shell i runtime-kešira karte, slike, fontove i JSON podatke u odvojenim keševima s rokovima trajanja.

### Performanse koje su već urađene
- Code splitting na nivou ruta (`React.lazy`) za sve teške stranice; ručni vendor chunkovi za React, MapLibre i html5-qrcode.
- Zajednički singleton GPS watcher da više konzumenata ne otvara više GPS praćenja.
- Analitika vezana za pristanak; preconnect/preload hintovi u `index.html`.

---

## 6. Deployment

### Vercel (web)
- Framework preset: Vite; build `npm run build`; izlaz `dist/`.
- `vercel.json` preusmjerava sve rute koje nisu fajlovi ni `/api` na `/index.html` (SPA fallback) i postavlja MIME header za video resurse.
- Postavite varijable okruženja u postavkama Vercel projekta; redeploy nakon promjene.

### Capacitor (Android)
- `appId: com.tuzlatourguide`; web resursi se kopiraju iz `dist/`.
- `scripts/fix-capacitor-gradle.mjs` popravlja Gradle konfiguraciju nakon svakog sync-a (`postsync:android`).

### PWA
- Manifest generira `vite-plugin-pwa` iz `vite.config.ts` (ikone u `resources/`).
- Ažuriranja service workera idu s korisničkim promptom (`registerType: 'prompt'`, `ReloadPrompt` komponenta).

---

## 7. Sigurnosne napomene

- **Supabase:** na klijentskoj strani koristi se samo publishable ključ; završetak questa oslanja se na RPC s validacijom na serveru i RLS. Ne isključujte RLS na tabelama `profiles`, `quests` i `quest_completions`.
- **Geoapify ključevi** rješavaju se kroz `utils/geoapifyKeys.ts` s prioritetom env varijabli. Ključevi ugrađeni u browser bundle su po prirodi javni — ograničite ih HTTP referrerom u Geoapify kontrolnoj tabli i postavite kvote.
- **Firebase** web konfiguracija u `public/firebase-messaging-sw.js` je po dizajnu javna (Firebase klijentska konfiguracija nije tajna); sigurnosna pravila žive na serveru.
- **Events API:** serverless events rute su arhivirane (`archive/events-external/`); historijska postavka admin tokena dokumentirana je u `docs/EVENTS_API_SECURITY.md` i ostaje važeća ako se API vrati.

---

## 8. Poznati problemi i tehnički dug (stanje po ovom pregledu)

1. **Pad rute `/quest`:** `components/MapQuestView.tsx:703` renderuje `<ARGuide>`, koji više nije definisan (komponenta je premještena u `archive/`). AR split prikaz puca u runtimeu; grešku hvata ErrorBoundary. *Prioritet: P0.*
2. **`npx tsc --noEmit` ne prolazi** jer je `archive/` unutar include opsega tsconfiga i stari fajlovi tamo referenciraju obrisane module. Dodajte `archive` u `exclude` u `tsconfig.json` i uključite `typecheck` skriptu u CI. *Prioritet: P0.*
3. **Duplirani Supabase klijent:** `lib/supabaseClient.ts` i `lib/supabaseclient.ts` su identični fajlovi koji se razlikuju samo po velikim/malim slovima imena — prava opasnost na fajl sistemima koji ne razlikuju velika i mala slova. Zadržite jedan, obrišite drugi. *Prioritet: P0.*
4. **Mrtav kod:** `PlayerDashboard.tsx` (lazy importiran, ali nikad prikazan — chunk od ~47 kB), revizija upotrebe `QrScannerModal`, lanac štednje baterije (`BatterySaverToggle`, `useBatterySaver`, `batterySaverConfig`, `BATTERY_SAVER_FEATURE.md`), `NavigationHud`, `PinchZoomContainer`, `AppFaqAndContact`, `types/index.ts`, `utils/questRuntimePolicy.ts` i `lib/supabaseclient.ts`.
5. **Nekorištene zavisnosti:** `firebase` (SW koristi CDN compat skripte), `glob`, `edge-tts` (3 paketa), `maplibregl-minimap`, `pannellum` (npm — vendored kopija je u `public/`), `react-camera-pro`, `@emotion/is-prop-valid`, `@types/mapbox-gl`. Također `vite-pwa`/`vite-plugin-node-polyfills` stoje u `dependencies` umjesto `devDependencies`.
6. **Težina precachea:** PWA precache je ~5,2 MB, a entry chunk ~683 kB (205 kB gzip) — uglavnom sadržaj iz `constants.tsx`. Prebacite sadržaj u JSON, podijelite ga po sekcijama i stegnite `globPatterns`.
7. **Nema CI-ja, testova ni lintera:** nema GitHub Actions workflowa, unit/E2E testova ni ESLint/Prettier konfiguracija. Uporedivi open-source vodiči (npr. AudioGuideKit player-react, SmartCompanion) isporučuju Playwright E2E testove i dokumentacijske sajtove.
8. **JSON-LD `aggregateRating`** u `index.html` navodi ocjenu 4,6/5 s 847 glasova koja ne odgovara provjerljivim podacima o recenzijama — rizik po Google pravila za strukturirane podatke.
9. **Obfuskirani fallback API ključa** u `utils/geoapifyKeys.ts` namjerno dijeli ključ da bi izbjegao skenere tajni — uklonite hardkodirani fallback i oslonite se na env varijable.

---

## 9. Vodič za održavanje

- **Dodavanje quest POI-ja:** uredite `constants/questData.ts` (id, koordinate, QR payload, audio), dodajte odgovarajući red u Supabase i ažurirajte `QUEST_GAME_MANUAL.md`.
- **Dodavanje sadržajnih sekcija:** podaci žive u `constants.tsx` / `utils/cityGuideData.ts`; komponente u `components/` ih konzumiraju kroz props ili `GlobalAppContext`.
- **Prijevodi:** UI stringovi su inline `lang === 'bs' ? … : …` uslovi; centralni i18n rječnik je preporučena refaktorizacija.
- **Prije PR-a:** pokrenite `npm run build`, a (jednom kada se uključi) `npx tsc --noEmit`; testirajte kameru/lokaciju/offline ponašanje na fizičkom uređaju ako su pogođeni.
- **Red čistoće:** držite `archive/` van tsconfiga, ne commitujte `dev-dist/` i provjerite `git status` prije commita generisanih fajlova.
