import { neon } from '@neondatabase/serverless';

type Request = { method?: string; query?: Record<string, string | string[] | undefined> };
type Response = {
  setHeader(name: string, value: string): void;
  status(code: number): Response;
  json(value: unknown): void;
};

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  if (process.env.APP_ORIGIN) {\n    res.setHeader('Access-Control-Allow-Origin', process.env.APP_ORIGIN);\n    res.setHeader('Vary', 'Origin');\n  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return res.status(503).json({ error: 'Database is not configured' });

  try {
    const sql = neon(databaseUrl);
    const id = typeof req.query?.id === 'string' ? req.query.id : null;
    const category = typeof req.query?.category === 'string' ? req.query.category : null;

    const rows = await sql`
      select id, slug, name, name_bs, category, latitude, longitude,
             image_path, marker_image_path, properties
      from public.locations
      where is_active = true
        and (${id}::text is null or id = ${id})
        and (${category}::text is null or category = ${category})
      order by name asc
      limit 500
    `;

    return res.status(200).json({ locations: rows });
  } catch (error) {
    console.error('[api/locations]', error);
    return res.status(500).json({ error: 'Unable to load locations' });
  }
}
