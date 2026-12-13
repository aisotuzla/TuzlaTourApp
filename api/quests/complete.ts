import { createClient } from '@supabase/supabase-js';
import { createNeonClient } from '../../lib/neonDb.js';

type Request = { method?: string; headers: Record<string, string | string[] | undefined>; body?: unknown };
type Response = { setHeader(name: string, value: string): void; status(code: number): Response; json(value: unknown): void };

export default async function handler(req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const authorization = req.headers.authorization;
  const token = typeof authorization === 'string' && authorization.startsWith('Bearer ')
    ? authorization.slice(7).trim() : '';
  if (!token) return res.status(401).json({ ok: false, code: 'auth_required' });

  const body = req.body as { quest_id?: unknown; qr_payload?: unknown; latitude?: unknown; longitude?: unknown } | null;
  const questId = typeof body?.quest_id === 'string' ? body.quest_id.trim() : '';
  const qrPayload = typeof body?.qr_payload === 'string' ? body.qr_payload.trim() : '';
  const latitude = Number(body?.latitude);
  const longitude = Number(body?.longitude);
  if (!questId || questId.length > 100 || !qrPayload || qrPayload.length > 2048 ||
      !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return res.status(400).json({ ok: false, code: 'invalid_request' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const missing = [
    !supabaseUrl ? 'SUPABASE_URL or VITE_SUPABASE_URL' : null,
    !supabaseKey ? 'SUPABASE_ANON_KEY / SUPABASE_PUBLISHABLE_KEY' : null,
  ].filter(Boolean);
  if (missing.length) {
    console.error('[api/quests/complete] Missing configuration:', missing);
    return res.status(503).json({ ok: false, code: 'service_not_configured', missing });
  }

  try {
    const auth = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { data, error } = await auth.auth.getUser(token);
    if (error || !data.user) return res.status(401).json({ ok: false, code: 'invalid_session' });

    const sql = createNeonClient();
    const rows = await sql`
      select public.complete_tuzla_quest(
        ${data.user.id}::uuid, ${questId}, ${qrPayload}, ${latitude}, ${longitude}
      ) as result
    `;
    return res.status(200).json(rows[0]?.result ?? { ok: false, code: 'empty_response' });
  } catch (error) {
    const databaseCode = typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32)
      : undefined;
    console.error('[api/quests/complete] Database/auth operation failed:', databaseCode || 'unknown');
    const diagnostic = error instanceof Error ? error.message.slice(0, 220) : 'Unknown server error';
    return res.status(500).json({ ok: false, code: 'database_error', database_code: databaseCode, diagnostic });
  }
}
