CREATE TABLE IF NOT EXISTS public.images (
  object_key TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'pending',
  summary TEXT,
  labels TEXT[] NOT NULL DEFAULT '{}',
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

