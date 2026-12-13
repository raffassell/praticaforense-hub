CREATE TABLE IF NOT EXISTS glossary_overrides (
  id TEXT PRIMARY KEY,
  hidden INTEGER NOT NULL CHECK (hidden IN (0, 1)),
  term TEXT NOT NULL,
  category TEXT NOT NULL,
  definition TEXT NOT NULL,
  source TEXT NOT NULL,
  example TEXT NOT NULL
);
