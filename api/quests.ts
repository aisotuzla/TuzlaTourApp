import { neon } from '@neondatabase/serverless';

type Request = { method?: string; query?: Record<string, string | string[] | undefined> };
type Response = { setHeader(name: string, value: string): void; status(code: number): Response; json(value: unknown): void };

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return res.status(503).json({ error: 'Database is not configured' });

  try {
    const sql = neon(databaseUrl);
    const rows = await sql`
      select p.id as phase_id, p.slug as phase_slug, p.title as phase_title,
             p.description as phase_description, p.sort_order as phase_order,
             q.id as quest_id, q.title as quest_title, q.description as quest_description,
             q.xp_reward, q.sort_order as quest_order, q.geofence_radius_meters,
             q.reward_key, l.id as location_id, l.slug as location_slug,
             l.name as location_name, l.name_bs as location_name_bs,
             l.category, l.latitude, l.longitude, l.image_path, l.marker_image_path,
             l.properties
      from public.quest_phases p
      join public.quests q on q.phase_id = p.id and q.is_active = true
      join public.locations l on l.id = q.location_id and l.is_active = true
      where p.is_active = true
      order by p.sort_order, q.sort_order
    `;

    const phases = new Map<number, any>();
    for (const row of rows) {
      if (!phases.has(Number(row.phase_id))) {
        phases.set(Number(row.phase_id), {
          id: Number(row.phase_id), slug: row.phase_slug, title: row.phase_title,
          description: row.phase_description, order: Number(row.phase_order), quests: [],
        });
      }
      phases.get(Number(row.phase_id)).quests.push({
        id: row.quest_id, title: row.quest_title, description: row.quest_description,
        xp_reward: Number(row.xp_reward), order: Number(row.quest_order),
        geofence_radius_meters: Number(row.geofence_radius_meters), reward_key: row.reward_key,
        location: {
          id: row.location_id, slug: row.location_slug, name: row.location_name,
          name_bs: row.location_name_bs, category: row.category,
          latitude: Number(row.latitude), longitude: Number(row.longitude),
          image_path: row.image_path, marker_image_path: row.marker_image_path,
          properties: row.properties,
        },
      });
    }
    return res.status(200).json({ phases: [...phases.values()], quest_count: rows.length });
  } catch (error) {
    console.error('[api/quests]', error);
    return res.status(500).json({ error: 'Unable to load quests' });
  }
}
