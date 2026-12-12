import { createHash } from 'node:crypto';
import { neon } from '@neondatabase/serverless';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required. Keep it server-side.');

const sql = neon(databaseUrl);

// Original QR links supplied by the app owner. The two Panonika images
// intentionally share one URL/hash and are registered as one verification token.
const qrEntries = [
  { file: 'QRAtelje.png', url: 'https://tuzlatour.vercel.app/quest/atelje_ismet', locationId: 'atelje-ismet-mujezinovic' },
  { file: 'QRBanja.png', url: 'https://tuzlatour.vercel.app/quest/slana_banja', locationId: 'slana-banja' },
  { file: 'QRBingoCityCenter.png', url: 'https://tuzlatour.vercel.app/quest/bingo_city_centar', locationId: 'bingo-city-center' },
  { file: 'QRMesaStatue.png', url: 'https://tuzlatour.vercel.app/quest/mesa_selimovic', locationId: 'mesa-selimovic' },
  { file: 'QRPannonica.png', url: 'https://tuzlatour.vercel.app/quest/panonika', locationId: 'pannonian-lakes' },
  { file: 'QRStaraCesma.png', url: 'https://tuzlatour.vercel.app/quest/stara_cesma', locationId: 'drinking-fountain' },
  { file: 'QRTrgSlobode.png', url: 'https://tuzlatour.vercel.app/quest/trg_slobode', locationId: 'freedom-square' },
  { file: 'QRkapija.png', url: 'https://tuzlatour.vercel.app/quest/kapija', locationId: 'kapija' },
  { file: 'QRpalacinkara.png', url: 'https://tuzlatour.vercel.app/quest/palacinkara_bagi', locationId: 'panckaces-house-bagi' },
  { file: 'QRpanonika.png', url: 'https://tuzlatour.vercel.app/quest/panonika', locationId: 'pannonian-lakes' },
  { file: 'QRslapovi.png', url: 'https://tuzlatour.vercel.app/quest/slapovi', locationId: 'slapovi' },
  { file: 'QRsonitrg.png', url: 'https://tuzlatour.vercel.app/quest/salt_square', locationId: 'salt-square' },
  { file: 'QRtvrtko.png', url: 'https://tuzlatour.vercel.app/quest/tvrtko_park', locationId: 'king-tvrtko-i' },
];

const unique = new Map();
for (const entry of qrEntries) {
  const hash = createHash('sha256').update(entry.url, 'utf8').digest('hex');
  const previous = unique.get(hash);
  if (previous && previous.locationId !== entry.locationId) {
    throw new Error('The same QR payload was assigned to different locations.');
  }
  unique.set(hash, {
    ...entry,
    hash,
    label: previous ? previous.label + ', ' + entry.file : entry.file,
  });
}

const locationIds = [...new Set([...unique.values()].map(entry => entry.locationId))];
const existing = await sql`
  select id from public.locations
  where id = any(${locationIds}::text[]) and is_active = true
`;
const existingIds = new Set(existing.map(row => row.id));
const missing = locationIds.filter(id => !existingIds.has(id));
if (missing.length) {
  throw new Error('Missing active locations in Neon: ' + missing.join(', ') +
    '. Run npm run db:seed:neon first.');
}

for (const entry of unique.values()) {
  await sql`
    insert into public.qr_codes
      (location_id, label, payload_sha256, gps_required, radius_meters, is_active)
    values
      (${entry.locationId}, ${entry.label}, ${entry.hash}, true, 20, true)
    on conflict (payload_sha256) do update set
      location_id = excluded.location_id,
      label = excluded.label,
      gps_required = excluded.gps_required,
      radius_meters = excluded.radius_meters,
      is_active = true
  `;
}

const [summary] = await sql`
  select count(*)::int as active_qr_codes
  from public.qr_codes where is_active = true
`;
console.log(`Imported/updated ${unique.size} unique QR codes from ${qrEntries.length} original images.`);
console.log(`Active QR codes currently in Neon: ${summary.active_qr_codes}`);
console.log('Original QR image files were not changed.');
