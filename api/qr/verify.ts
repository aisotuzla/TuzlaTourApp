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

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  // Same-origin requests need no CORS header. Set APP_ORIGIN only when a
  // separately hosted frontend is intentionally allowed to call this API.
  if (process.env.APP_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', process.env.APP_ORIGIN);
    res.setHeader('Vary', 'Origin');
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body as { payload?: unknown; latitude?: unknown; longitude?: unknown } | null;
  const payload = typeof body?.payload === 'string' ? body.payload.trim() : '';
  if (!payload || payload.length > 2048) {
    return res.status(400).json({ error: 'A valid QR payload is required' });
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return res.status(503).json({ error: 'Database is not configured' });

  try {
    const sql = neon(databaseUrl);
    const payloadHash = createHash('sha256').update(payload, 'utf8').digest('hex');
    const rows = await sql`
      select l.id, l.slug, l.name, l.name_bs, l.category, l.latitude, l.longitude,
             l.image_path, q.radius_meters, q.gps_required
      from public.qr_codes q
      join public.locations l on l.id = q.location_id
      where q.payload_sha256 = ${payloadHash}
        and q.is_active = true and l.is_active = true
      limit 1
    `;

    const location = rows[0] ?? null;
    if (!location) return res.status(404).json({ ok: false, code: 'qr_not_recognized' });

    const gpsRequired = Boolean(location.gps_required);
    let distance: number | null = null;
    const radiusMeters = Number(location.radius_meters);

    if (gpsRequired) {
      const latitude = Number(body?.latitude);
      const longitude = Number(body?.longitude);
      if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
          !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        return res.status(400).json({ error: 'Valid device coordinates are required for this QR code' });
      }

      distance = distanceMeters(
        latitude, longitude, Number(location.latitude), Number(location.longitude),
      );
      if (distance > radiusMeters) {
        return res.status(200).json({
          ok: false,
          code: 'outside_radius',
          distance_meters: Math.round(distance),
          radius_meters: radiusMeters,
        });
      }
    }

    return res.status(200).json({
      ok: true,
      location: {
        id: location.id,
        slug: location.slug,
        name: location.name,
        name_bs: location.name_bs,
        category: location.category,
        image_path: location.image_path,
      },
      distance_meters: distance === null ? null : Math.round(distance),
    });
  } catch (error) {
    console.error('[api/qr/verify]', error);
    return res.status(500).json({ error: 'Unable to verify QR code' });
  }
}
