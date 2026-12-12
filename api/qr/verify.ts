import { createHash } from 'node:crypto';
import { neon } from '@neondatabase/serverless';

type Request = { method?: string; body?: unknown };
type Response = {
  setHeader(name: string, value: string): void;
  status(code: number): Response;
  json(value: unknown): void;
};

const distanceMeters = (aLat: number, aLon: number, bLat: number, bLon: number) => {
  const rad = Math.PI / 180;
  const dLat = (bLat - aLat) * rad;
  const dLon = (bLon - aLon) * rad;
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const parseCoordinates = (payload: string): [number, number] | null => {
  const match = payload.match(/(?:geo:|@|[?&](?:q|query|ll|center)=)?\s*(-?\d+(?:\.\d+)?)(?:%2[cC]|,)\s*(-?\d+(?:\.\d+)?)/i);
  if (!match) return null;
  const lat = Number(match[1]);
  const lon = Number(match[2]);
  return Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
    Number.isFinite(lon) && lon >= -180 && lon <= 180 ? [lat, lon] : null;
};

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', process.env.APP_ORIGIN ?? '*');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body as { payload?: unknown; latitude?: unknown; longitude?: unknown } | null;
  const payload = typeof body?.payload === 'string' ? body.payload.trim() : '';
  const latitude = Number(body?.latitude);
  const longitude = Number(body?.longitude);

  if (!payload || payload.length > 2048) return res.status(400).json({ error: 'A valid QR payload is required' });
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return res.status(400).json({ error: 'Valid device coordinates are required' });
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return res.status(503).json({ error: 'Database is not configured' });

  try {
    const sql = neon(databaseUrl);
    const payloadHash = createHash('sha256').update(payload, 'utf8').digest('hex');
    const exact = await sql`
      select l.id, l.slug, l.name, l.name_bs, l.category, l.latitude, l.longitude,
             l.image_path, q.radius_meters
      from public.qr_codes q
      join public.locations l on l.id = q.location_id
      where q.payload_sha256 = ${payloadHash}
        and q.is_active = true and l.is_active = true
      limit 1
    `;

    let location = exact[0] ?? null;
    let radiusMeters = location ? Number(location.radius_meters) : 20;

    // Existing physical QR stickers may encode a geographic point rather than a
    // random token. Resolve those legacy coordinate payloads against the POI list.
    if (!location) {
      const qrPoint = parseCoordinates(payload);
      if (qrPoint) {
        const nearby = await sql`
          select id, slug, name, name_bs, category, latitude, longitude, image_path
          from public.locations where is_active = true
        `;
        const candidates = nearby.map((item) => ({
          item,
          distance: distanceMeters(qrPoint[0], qrPoint[1], Number(item.latitude), Number(item.longitude)),
        })).sort((a, b) => a.distance - b.distance);
        if (candidates[0] && candidates[0].distance <= 60) location = candidates[0].item;
      }
    }

    if (!location) return res.status(404).json({ ok: false, code: 'qr_not_recognized' });

    const distance = distanceMeters(latitude, longitude, Number(location.latitude), Number(location.longitude));
    if (distance > radiusMeters) {
      return res.status(200).json({ ok: false, code: 'outside_radius', distance_meters: Math.round(distance), radius_meters: radiusMeters });
    }

    return res.status(200).json({
      ok: true,
      location: {
        id: location.id, slug: location.slug, name: location.name,
        name_bs: location.name_bs, category: location.category, image_path: location.image_path,
      },
      distance_meters: Math.round(distance),
    });
  } catch (error) {
    console.error('[api/qr/verify]', error);
    return res.status(500).json({ error: 'Unable to verify QR code' });
  }
}
