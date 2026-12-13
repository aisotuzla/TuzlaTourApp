import { createNeonClient } from '../../lib/neonDb.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type Request = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: any;
};
type Response = {
  setHeader(name: string, value: string): void;
  status(code: number): Response;
  json(value: unknown): void;
};

const emptyMap = { 1: 0, 2: 0, 3: 0, 4: 0 };
const safeMap = (value: any, decimals = false) => {
  const result: Record<string, number> = {};
  for (const phase of [1, 2, 3, 4]) {
    const number = Number(value?.[phase] ?? value?.[String(phase)] ?? 0);
    result[String(phase)] = Number.isFinite(number) && number >= 0
      ? (decimals ? number : Math.floor(number)) : 0;
  }
  return result;
};

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'PUT') {
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const authorization = req.headers.authorization;
  const token = typeof authorization === 'string' && authorization.startsWith('Bearer ')
    ? authorization.slice(7).trim() : '';
  if (!token || !UUID_REGEX.test(token)) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const displayNameHeader = req.headers['x-player-name'];
    const displayName = typeof displayNameHeader === 'string' && displayNameHeader.trim()
      ? displayNameHeader.trim().slice(0, 80) : 'Tuzla Explorer';
    const sql = createNeonClient();
    const players = await sql`
      insert into public.players (auth_provider, auth_subject, email, display_name)
      values ('neon', ${token}::uuid, null, ${displayName})
      on conflict (auth_provider, auth_subject) do update set updated_at = now()
      returning id
    `;
    const playerId = players[0].id;

    if (req.method === 'GET') {
      const rows = await sql`
        select steps_by_phase, distance_meters_by_phase, calories_by_phase,
               total_steps, total_distance_meters, total_calories, weight_kg, height_cm, updated_at
        from public.player_step_stats where player_id = ${playerId}::uuid
      `;
      return res.status(200).json({ stats: rows[0] ?? null });
    }

    const body = req.body ?? {};
    const steps = safeMap(body.steps_by_phase);
    const distance = safeMap(body.distance_meters_by_phase, true);
    const calories = safeMap(body.calories_by_phase, true);
    const sum = (map: Record<string, number>) => Object.values(map).reduce((a, b) => a + b, 0);
    const totalSteps = Math.min(2000000, sum(steps));
    const totalDistance = Math.min(2000000, sum(distance));
    const totalCalories = Math.min(2000000, sum(calories));
    const weight = Number(body.weight_kg);
    const height = Number(body.height_cm);
    await sql`
      insert into public.player_step_stats (
        player_id, steps_by_phase, distance_meters_by_phase, calories_by_phase,
        total_steps, total_distance_meters, total_calories, weight_kg, height_cm, updated_at
      ) values (
        ${playerId}::uuid, ${JSON.stringify(steps)}::jsonb, ${JSON.stringify(distance)}::jsonb,
        ${JSON.stringify(calories)}::jsonb, ${totalSteps}, ${totalDistance}, ${totalCalories},
        ${Number.isFinite(weight) && weight >= 20 && weight <= 300 ? weight : null},
        ${Number.isFinite(height) && height >= 100 && height <= 250 ? Math.floor(height) : null}, now()
      )
      on conflict (player_id) do update set
        steps_by_phase = excluded.steps_by_phase,
        distance_meters_by_phase = excluded.distance_meters_by_phase,
        calories_by_phase = excluded.calories_by_phase,
        total_steps = excluded.total_steps,
        total_distance_meters = excluded.total_distance_meters,
        total_calories = excluded.total_calories,
        weight_kg = excluded.weight_kg,
        height_cm = excluded.height_cm,
        updated_at = now()
    `;
    return res.status(200).json({ ok: true, total_steps: totalSteps });
  } catch (error) {
    console.error('[api/player/steps]', error);
    return res.status(500).json({ error: 'Unable to save step statistics' });
  }
}
