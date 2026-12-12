import { createClient } from '@supabase/supabase-js';
import { neon } from '@neondatabase/serverless';

type Request = { method?: string; headers: Record<string, string | string[] | undefined> };
type Response = { setHeader(name: string, value: string): void; status(code: number): Response; json(value: unknown): void };

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const authorization = req.headers.authorization;
  const token = typeof authorization === 'string' && authorization.startsWith('Bearer ')
    ? authorization.slice(7).trim() : '';
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const databaseUrl = process.env.DATABASE_URL;
  const missing = [
    !supabaseUrl ? 'SUPABASE_URL or VITE_SUPABASE_URL' : null,
    !supabaseKey ? 'SUPABASE_ANON_KEY / SUPABASE_PUBLISHABLE_KEY' : null,
    !databaseUrl ? 'DATABASE_URL' : null,
  ].filter(Boolean);
  if (missing.length) {
    console.error('[api/player/progress] Missing configuration:', missing);
    return res.status(503).json({ error: 'Player service is not configured', code: 'service_not_configured', missing });
  }

  try {
    const auth = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { data: authData, error: authError } = await auth.auth.getUser(token);
    if (authError || !authData.user) return res.status(401).json({ error: 'Invalid session' });

    const user = authData.user;
    const displayName = typeof user.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name.slice(0, 80) : 'Tuzla Explorer';
    const sql = neon(databaseUrl);
    const playerRows = await sql`
      insert into public.players (auth_provider, auth_subject, email, display_name)
      values ('supabase', ${user.id}::uuid, ${user.email ?? null}, ${displayName})
      on conflict (auth_provider, auth_subject) do update
        set email = excluded.email, updated_at = now()
      returning id, display_name, email, created_at
    `;
    const player = playerRows[0];
    const [xpRows, completionRows, rewardRows] = await Promise.all([
      sql`select coalesce(sum(amount), 0)::integer as xp_total from public.xp_ledger where player_id = ${player.id}::uuid`,
      sql`
        select c.quest_id, c.xp_awarded, c.completed_at, q.title, q.phase_id,
               l.name as location_name, l.name_bs as location_name_bs
        from public.quest_completions c
        join public.quests q on q.id = c.quest_id
        join public.locations l on l.id = c.location_id
        where c.player_id = ${player.id}::uuid
        order by c.completed_at desc
      `,
      sql`
        select r.id, r.title, r.description, r.reward_type, pr.status, pr.unlocked_at, pr.redeemed_at
        from public.player_rewards pr join public.reward_catalog r on r.id = pr.reward_id
        where pr.player_id = ${player.id}::uuid
        order by pr.unlocked_at desc
      `,
    ]);
    const xpTotal = Number(xpRows[0]?.xp_total ?? 0);
    const level = Math.floor(xpTotal / 500) + 1;
    return res.status(200).json({
      player,
      xp_total: xpTotal,
      level,
      quests_completed: completionRows.length,
      completed_quests: completionRows,
      rewards: rewardRows,
    });
  } catch (error) {
    const errorRecord = typeof error === 'object' && error !== null ? error as { code?: unknown; message?: unknown; name?: unknown } : {};
    const databaseCode = typeof errorRecord.code === 'string'
      ? errorRecord.code.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32)
      : undefined;
    const diagnostic = typeof errorRecord.message === 'string'
      ? errorRecord.message.replace(/postgres(?:ql)?:\/\/[^\s]+/gi, '[database connection]').replace(/password\s*[:=]\s*[^\s,;]+/gi, 'password=[redacted]').slice(0, 180)
      : typeof errorRecord.name === 'string' ? errorRecord.name.slice(0, 80) : 'Unknown server error';
    console.error('[api/player/progress] Database/auth operation failed:', { code: databaseCode || 'unknown', diagnostic });
    return res.status(500).json({
      error: 'Unable to load player progress',
      code: 'database_error',
      database_code: databaseCode || 'unclassified_database_error',
      diagnostic,
    });
  }
}
