# Tuzla Tour Guide

**Tuzla Tour Guide** je višejezična web i Android aplikacija za istraživanje Tuzle, Bosne i Hercegovine. Aplikacija objedinjuje gradski vodič, interaktivnu mapu, GPS navigaciju, igru istraživanja **Tuzla Quest**, QR skeniranje, audio sadržaje i praktične turističke informacije.

Aplikacija je izgrađena pomoću **Reacta 18, TypeScripta i Vitea 6**. Dostupna je kao **Progressive Web App (PWA)**, a Android verzija koristi **Capacitor 8**.

Podržani jezici su bosanski (`bs-BA`), engleski (`en`, uključujući zasebnu `/en` SEO rutu i `hreflang` oznake), njemački (`de`) i turski (`tr`).

---

## Glavne mogućnosti

### Interaktivna mapa i navigacija

- Interaktivna mapa Tuzle zasnovana na **MapLibre GL**.
- Online prikaz koristi vanjske kartografske servise i Geoapify stilove.
- Lokalna vektorska mapa koristi **PMTiles** arhivu i poseban offline stil.
- Prikaz lokacije korisnika putem GPS-a.
- Prikaz interesnih tačaka (POI), detalja lokacija i udaljenosti.
- Pješačko rutiranje koristi Geoapify servis i zato zahtijeva internet vezu.
- Dostupni su prikaz kompasa i navigacija prema odabranoj lokaciji.

### Tuzla Quest – igra istraživanja grada

Tuzla Quest vodi igrača kroz četiri faze i gradske lokacije. QR kodovi služe za potvrdu posjete, a napredak i nagrade povezani su sa neon backendom.

- Četiri faze potrage i sistem nagrada.
- QR skener zasnovan na `html5-qrcode`.
- GPS provjera lokacije kao dio procesa potvrde.
- Anonimna gostujuća sesija putem neon Autha; nije potreban klasični korisnički račun s e-mailom i lozinkom.
- Server-side potvrda završetka zadatka putem neon RPC funkcije.
- Igrački profil, XP bodovi i pregled napretka.
- Dodatni sadržaji za otključane lokacije, uključujući 3D prikaze i digitalne vaučere.
- Jednostavan brojač koraka koji procjenjuje hodanje na osnovu GPS kretanja. Rezultati se čuvaju lokalno na uređaju, a ne u neon bazi.
- Lokalni podsjetnik za blizinu nezavršene lokacije, ako su potrebne dozvole dostupne.

**Napomena:** QR skeniranje može se otvoriti na uređaju, ali potvrda nagrade, prijava gostujuće sesije i sinhronizacija napretka zahtijevaju internet i dostupnost neon servisa.

### Proslave i dodatni sadržaji

- Animirani prozori za završetak faza.
- Umjereni konfeti efekti putem `canvas-confetti`.
- Interaktivna kartica za grebanje i otkrivanje nagrade.
- 3D prikazi Kamene Povelje Kulina bana.
- Audio i video sadržaji vezani za pojedine lokacije.

3D prikazi koriste WebGL/Three.js. Neki od njih učitavaju biblioteku Three.js sa vanjskog CDN-a, pa njihov rad nije zagarantovan bez prethodnog učitavanja i dostupne mrežne kopije.

### Gradski vodič i praktične informacije

- Historija i kulturno naslijeđe Tuzle.
- Audio vodič i naracije za odabrane lokacije.
- Restorani, kafići i smještaj.
- Prijevoz, autobuske informacije i praktični turistički savjeti.
- Planer putovanja, bilješke i kalendar događaja.
- Pregled sadržaja na četiri jezika.
- **Tuzla Quest** — igra potrage za skrivenim QR kodovima na pravim lokacijama koristeći geofencing i potvrdu QR kodom za otključavanje novih lokacija, sadržaja i nagrada. Podsticaj za šetnju i istraživanje Tuzle.

---

## Offline rad – šta je dostupno bez interneta

Aplikacija ima offline mehanizam, ali **nije svaki sadržaj automatski dostupan offline**. Važno je razlikovati lokalnu mapu, aplikacijski okvir i sadržaje koji se preuzimaju tek kada ih korisnik prvi put otvori.

| Dio aplikacije | Trenutno ponašanje |
| --- | --- |
| Aplikacijski okvir (HTML, JavaScript i CSS) | PWA servisni radnik unaprijed kešira izgrađeni aplikacijski okvir. |
| Lokalna vektorska mapa | PMTiles arhiva je približno 4 MB. Aplikacija pokušava da je sačuva u Cache Storage i OPFS memoriju dok je uređaj online. Offline prikaz mape zavisi od uspješno preuzete i sačuvane arhive. |
| Stil offline mape i osnovni podaci POI | Lokalni stilovi (`offline-style.json`, `offline-vector-style.json`), sprite datoteke, `poi.geojson`, `tour-data.geojson` i `slapoviO.webp` unaprijed su keširani u servisnom radniku. |
| Fotografije i galerije | Unaprijed se keširaju 4 ilustracije historije (`HistoryBA.webp`, `HistoryBA2.webp`, `HistoryEN.webp`, `HistoryEN2.webp`), prve 2 bosanske City Guide stranice (`GradTuzla-1.webp`, `GradTuzla-2.webp`), `PannonicaBA.webp`, `PannonicaEN.webp` te ključne UI/logo slike i ikone iz `includeAssets`. Ostale City Guide stranice, DE/TR ilustracije historije i galerijske/POI fotografije keširaju se tek nakon prvog uspješnog učitavanja (`landing-images-cache` / `images-cache`). |
| Audio MP3 sadržaji | MP3 audio datoteke **nisu** unaprijed keširane u servisnom radniku. Sve historijske, City Guide i POI naracije keširaju se tek nakon prvog uspješnog puštanja (`audio-lazy-cache`, `CacheFirst`, do 40 datoteka / 90 dana). |
| 3D sadržaji | HTML 3D prikazi i vanjska Three.js biblioteka nisu dio unaprijed keširanog offline paketa (Three.js se kešira nakon prvog učitavanja). |
| QR nagrade i igrački napredak | Potvrda zadataka i sinhronizacija zahtijevaju Neon vezu. |
| Pješačko rutiranje i online 3D stil | Zahtijevaju internet i vanjske servise. |

**Pokrivenost POI audio naracijama:** u `public/audio/pois` trenutno postoji 9 bosanskih, 7 engleskih i 7 njemačkih MP3 datoteka; turske POI MP3 datoteke nisu prisutne. Nedostaju lokalne naracije za Stara Česma i Bagi na bosanskom, a u engleskom i njemačkom nedostaju i Slapovi i Bingo City Centar. Ovo ne sprečava aplikaciju da prikaže tekstualni sadržaj POI lokacija.

Android aplikacija sadrži lokalne web resurse u instalacijskom paketu, ali funkcije koje zavise od vanjskih servisa i dalje zahtijevaju internet.

### Veličina lokalnih resursa u repozitoriju

Približna veličina datoteka u trenutnoj grani:

- Slike u `public/assets`: **24,57 MB**.
- Audio datoteke u `public/audio`: **14,09 MB** (29 MP3 datoteka).
- Mape u `public/maps`: **7,37 MB**, uključujući PMTiles arhivu i GeoJSON podatke.

Ove brojke predstavljaju resurse u repozitoriju, a ne veličinu instalacije ili početnog preuzimanja. PWA servisni radnik (`vite.config.ts`) unaprijed kešira samo aplikacijski okvir (`**/*.{js,css,html,ico,svg}`), ključne `includeAssets` slike/ikone i fajlove lokalne mape; ostali audio i galerijski sadržaji preuzimaju se po potrebi (lazy-loaded) i keširaju nakon prvog otvaranja/puštanja.

Mape, Quest ekran, QR skener i sekundarni ekrani učitavaju se kao odvojeni JavaScript chunkovi tek kada korisnik otvori odgovarajuću funkciju. To smanjuje količinu JavaScripta potrebnu za početni ekran; ukupna veličina svih funkcija aplikacije se time ne smanjuje, već se njihov kod preuzima po potrebi.

---

## Tehnologije

| Oblast | Tehnologije |
| --- | --- |
| Korisnički interfejs | React 18, TypeScript |
| Izgradnja aplikacije | Vite 6 |
| Stilovi i animacije | Tailwind CSS 4, Framer Motion |
| Ikone i efekti | Lucide React, canvas-confetti |
| Mape | MapLibre GL, PMTiles, GeoJSON |
| Rutiranje i kartografski servisi | Geoapify |
| Backend i autentifikacija | Neon Auth, PostgreSQL i RPC |
| Mobilna aplikacija | Capacitor 8, Android |
| QR skener | html5-qrcode |
| Offline/PWA | vite-plugin-pwa i Workbox |
| Analitika | Vercel Analytics, Speed Insights i Google Tag Manager (učitavaju se tek nakon saglasnosti za analitiku) |

---

## Struktura projekta

```text
TuzlaTourApp/
├── App.tsx                    # Glavni okvir, rute i logika završetka potrage
├── index.html                 # HTML ulazna tačka i metapodaci
├── index.css                  # Globalni stilovi
├── constants.tsx              # Statički podaci i lokacije
├── constants/                 # POI podaci, faze i predlošci obavijesti
├── components/                # Ekrani, mape, modali i UI komponente
├── contexts/                  # Globalni i audio konteksti
├── hooks/                     # GPS, kompas, offline i runtime logika
├── lib/                       # neon klijent, sesije i tipovi baze
├── utils/                     # Geo, QR, PMTiles i offline pomoćne funkcije
├── public/
│   ├── assets/                # Fotografije, ilustracije i 3D HTML sadržaji
│   ├── audio/                 # Audio naracije
│   └── maps/                  # PMTiles arhiva, stilovi i GeoJSON
├── src/maps/                  # Izvorni stilovi lokalne mape
├── android/                   # Capacitor Android projekat
├── docs/                      # Dokumentacija
├── scripts/                   # Pomoćne razvojne skripte
├── package.json               # Zavisnosti i npm komande
├── capacitor.config.ts        # Capacitor konfiguracija
└── vite.config.ts             # Vite i PWA/Workbox konfiguracija
```

---

## Pokretanje projekta

### Preduslovi

- Node.js **24.12.0** ili noviji.
- npm.
- Git.

### Instalacija

```bash
git clone https://github.com/aisotuzla/TuzlaTourApp.git
cd TuzlaTourApp
npm ci
```


Za Geoapify servise mogu se postaviti odgovarajući ključevi:

```env
VITE_GEOAPIFY_GEOCODING_API=YOUR_KEY
VITE_GEOAPIFY_MAP_TILES_API=YOUR_KEY
VITE_GEOAPIFY_ROUTING_API=YOUR_KEY
VITE_GEOAPIFY_STATIC_API=YOUR_KEY
```

Ključevi koji počinju sa `VITE_` ulaze u klijentsku aplikaciju i ne smiju se tretirati kao tajni serverski ključevi. Ograničiti ih pravilima servisa i domenama gdje je to moguće.

### Razvoj i izgradnja

```bash
npm run dev
npm run build
npm run preview
```

### Android

```bash
npm run sync:android
npx cap open android
```

Komanda `sync:android` prvo izvršava produkcijsku Vite izgradnju, a zatim sinhronizuje web resurse i Capacitor dodatke u Android projekat.

---

## Dokumentacija

- [Uputstvo za igru Tuzla Quest](QUEST_GAME_MANUAL.md)
- [Korisničko uputstvo i vodič kroz Quest](docs/USER_MANUAL_AND_QUEST_GUIDE.md)
- [Privatnost po dizajnu i zaštita ličnih podataka u BiH](docs/PRIVATNOST_PO_DIZAJNU_I_ZZLP_BIH.md)
- [Politika privatnosti](PRIVACY_POLICY.md)
- [Politika kolačića](COOKIE_POLICY.md)

---

## Kontakt

Projekat: **AISO Tuzla**  
Lokacija: Tuzla, Bosna i Hercegovina  
E-mail: [aiso_tuzla@proton.me](mailto:aiso_tuzla@proton.me)

## Recent Updates
- **Explorer's Chronicle**: Integrated `QuestChronicle.tsx` and `utils/chronicleData.ts` as a **Chronicle** tab in `TaskManager.tsx` with phase maps, 3D model viewers (`povelja_kulina_bana_3d.html`, `stara_cesma_3d.html`), and local memory notes.
- **Neon Calendar API**: Added `api/calendar.ts` (edge-cached `GET /api/calendar`) backed by `database/neon/calendar.sql` and wired `EventCalendarView.tsx` to load and merge Neon events.
- **Phase 3 Bingo Theme & QR Scanner**: Updated `PhaseCelebrationModal.tsx` with the Bingo City Centar Tuzla green-white theme and fixed `QrScannerModal.tsx` single-fire scan locking.
