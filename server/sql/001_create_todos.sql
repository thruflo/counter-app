CREATE TABLE IF NOT EXISTS public.todos (
  id UUID PRIMARY KEY,
  text TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Optional helper index for ordering by creation time
CREATE INDEX IF NOT EXISTS todos_created_at_idx ON public.todos (created_at DESC);
