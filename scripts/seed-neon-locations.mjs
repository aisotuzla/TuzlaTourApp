import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { neon } from '@neondatabase/serverless';

const here = dirname(fileURLToPath(import.meta.url));
const geojsonPath = resolve(here, '../public/maps/poi.geojson');
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required. Keep it server-side; never prefix it with VITE_.');
}

const sql = neon(databaseUrl);
const collection = JSON.parse(await readFile(geojsonPath, 'utf8'));

if (collection.type !== 'FeatureCollection' || !Array.isArray(collection.features)) {
  throw new Error('Expected a GeoJSON FeatureCollection in public/maps/poi.geojson');
}

const slugify = (value) => String(value)
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

let imported = 0;
for (const feature of collection.features) {
  if (feature?.geometry?.type !== 'Point' || !Array.isArray(feature.geometry.coordinates)) continue;
  const [longitude, latitude] = feature.geometry.coordinates;
  const p = feature.properties ?? {};
  if (typeof longitude !== 'number' || typeof latitude !== 'number') continue;

  const name = String(p.name ?? p.name_bs ?? '').trim();
  if (!name) continue;
  const id = String(p.id ?? slugify(name));
  const slug = slugify(id) || slugify(name);
  const imagePath = p['popup-image'] ?? p.image ?? null;
  const markerImagePath = p['marker-image'] ?? null;

  await sql`
    insert into public.locations
      (id, slug, name, name_bs, category, latitude, longitude,
       image_path, marker_image_path, properties, is_active, updated_at)
    values
      (${id}, ${slug}, ${name}, ${p.name_bs ?? null},
       ${p.category ?? 'other'}, ${latitude}, ${longitude},
       ${imagePath}, ${markerImagePath}, ${JSON.stringify(p)}::jsonb,
       true, now())
    on conflict (id) do update set
      slug = excluded.slug,
      name = excluded.name,
      name_bs = excluded.name_bs,
      category = excluded.category,
      latitude = excluded.latitude,
      longitude = excluded.longitude,
      image_path = excluded.image_path,
      marker_image_path = excluded.marker_image_path,
      properties = excluded.properties,
      updated_at = now()
  `;
  imported += 1;
}

console.log(`Imported/updated ${imported} Tuzla locations from ${geojsonPath}`);
