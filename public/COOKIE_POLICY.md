# Politika kolačića i lokalne pohrane

**Posljednji pregled koda:** 30. decembar 2026.

Ova politika objašnjava upotrebu kolačića, browser pohrane i sličnih tehnologija u Tuzla Tour Guide. Radni je dokument, a ne pravno mišljenje. Prije javne objave treba potvrditi produkcijsku konfiguraciju i pružaoce usluga.

## 1. Kolačići i lokalna pohrana

Aplikacija koristi browser `localStorage` ili Capacitor Preferences, zavisno od platforme, za pamćenje odabranih postavki i funkcionalnog stanja. U pregledanom kodu odluka o pristanku čuva se pod ključem `tuzla_cookie_consent`, a ostale lokalne vrijednosti uključuju jezik, lokalni identifikator igrača (`tuzla_player_id`), Quest napredak i evidenciju skeniranja (`tuzla_unlocked`, `tuzla_celebrated_phases`, `tuzla_scan_ledger`) te lične bilješke iz **Explorer's Chronicle / Dnevnika istraživača** (`tuzla_chronicle_memories_v1`). Neon SDK može lokalno čuvati podatke anonimne sesije.

Lokalna pohrana nije isto što i serverska pohrana. Brisanje lokalnih postavki ili historije ne potvrđuje brisanje prethodnih serverskih Quest zapisa.

## 2. Pristanak i opcionalna analitika

Opcionalni **Vercel Analytics**, **Speed Insights** i **Google Tag Manager (`GTM-TJTVB2X5`)** učitavaju se kroz aplikacijski tok tek kada je odabrana opcionalna analitika. Odluka se pamti lokalno; nakon brisanja lokalnih podataka može se ponovo tražiti izbor.

Traka za pristanak je lokalizovana i prikazuje se na sva četiri podržana jezika aplikacije (`bs`, `en`, `de`, `tr`). Opcionalnu analitiku možete prihvatiti ili odbiti; osnovni vodič radi i ako odaberete samo neophodne kolačiće.

## 3. Vanjski sadržaj i tehnički podaci

Za isporuku aplikacije, mapa, ruta, fontova, medija i drugih vanjskih resursa mogu se slati standardni mrežni zahtjevi pružaocima hostinga, CDN-a, mapa i sadržaja. Takvi zahtjevi mogu pružaocu otkriti IP adresu, vrijeme i tehnička zaglavlja potrebna za isporuku resursa.

Tačan spisak aktivnih servisa, njihova konfiguracija, logovi i rokovi čuvanja trebaju se potvrditi prema produkcijskoj postavci.

## 4. Upravljanje i reset

Pristanak i lokalne postavke možete resetovati brisanjem podataka web-stranice u pregledniku. Na Android uređaju brisanje pohrane ili ponovna instalacija može ukloniti lokalne postavke i napredak. Efekti se mogu razlikovati po platformi.

Reset uređaja ne mora obrisati podatke koji su ranije poslani na server. Za zahtjev koji se odnosi na serverske podatke kontaktirajte nas putem [kontakt forme](https://tuzlatour.vercel.app/contact).

## 5. Kontakt i povezani dokumenti

Za pitanja koristite [kontakt formu](https://tuzlatour.vercel.app/contact).

- [Politika privatnosti](./PRIVACY_POLICY.md)
