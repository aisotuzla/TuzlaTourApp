import { neon } from '@neondatabase/serverless';

/**
 * Resolve a Neon URL from common Vercel/Neon integration variable names.
 * Trim accidental whitespace/quotes, and reject placeholders without exposing
 * credentials in logs or API responses.
 */
export function createNeonClient() {
  const names = [
    'DATABASE_URL',
    'POSTGRES_URL',
    'NEON_DATABASE_URL',
    'POSTGRES_PRISMA_URL',
    'DATABASE_URL_UNPOOLED',
    'POSTGRES_URL_NON_POOLING',
  ] as const;

  const invalid: string[] = [];
  for (const name of names) {
    const raw = process.env[name];
    if (typeof raw !== 'string' || !raw.trim()) continue;

    let value = raw.trim();
    // Vercel env values should not be quoted, but tolerate a single pair
    // accidentally copied from a .env file.
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1).trim();
    }

    try {
      const parsed = new URL(value);
      if (
        (parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:') &&
        parsed.hostname &&
        parsed.username &&
        parsed.password &&
        parsed.pathname.length > 1
      ) {
        return neon(value);
      }
    } catch {
      // Continue to another configured Neon/Postgres URL.
    }
    invalid.push(name);
  }

  const configured = names.filter((name) => Boolean(process.env[name]?.trim()));
  const detail = configured.length
    ? `Invalid PostgreSQL URL in: ${invalid.join(', ')}. Expected a postgres:// or postgresql:// Neon connection string.`
    : 'No database URL is configured. Add DATABASE_URL in Vercel with the Neon PostgreSQL connection string.';
  throw new Error(detail);
}
