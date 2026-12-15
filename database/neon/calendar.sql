-- 1. Create the "Calendar" table
CREATE TABLE IF NOT EXISTS "Calendar" (
    id SERIAL PRIMARY KEY,
    event_date DATE NOT NULL,
    event_time TIME NULL,
    place TEXT NOT NULL,
    title TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Insert the 14 events from Dec.2026.csv
INSERT INTO "Calendar" (event_date, event_time, place, title)
VALUES
    ('2026-12-18', NULL, 'Trg slobode, Tuzla', 'Šejla Zonić – svečano otvaranje'),
    ('2026-12-19', NULL, 'Trg slobode, Tuzla', 'Zosko & Folk Fingers; DJ Daki'),
    ('2026-12-20', NULL, 'Trg slobode, Tuzla', 'TBF; DJ Heat'),
    ('2026-12-21', NULL, 'Trg slobode, Tuzla', 'VIS Kapitalisti'),
    ('2026-12-22', NULL, 'Trg slobode, Tuzla', 'Edo i Azur'),
    ('2026-12-23', NULL, 'Trg slobode, Tuzla', 'Nesib Delibegović Neško i Stari grad'),
    ('2026-12-24', NULL, 'Trg slobode, Tuzla', 'Amna; Forora'),
    ('2026-12-25', NULL, 'Trg slobode, Tuzla', 'Večer posvećena Halidu Bešliću – Muhamed Nalić Hame, Mirza Hamzić i Azur Mehmedović'),
    ('2026-12-26', NULL, 'Trg slobode, Tuzla', 'Nina Badrić; TNT Band; dječiji program'),
    ('2026-12-27', NULL, 'Trg slobode, Tuzla', 'Grupa Retro'),
    ('2026-12-28', NULL, 'Trg slobode, Tuzla', 'Psihomodo Pop; DJ Giver'),
    ('2026-12-29', NULL, 'Trg slobode, Tuzla', 'Miach; DJ Yaha'),
    ('2026-12-30', NULL, 'Trg slobode, Tuzla', 'Sara Vojičić'),
    ('2026-12-31', NULL, 'Trg slobode, Tuzla', 'Javni doček Nove 2027. godine – Severina, Divan i DJ program');