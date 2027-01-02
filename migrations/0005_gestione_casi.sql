-- Gestione casi privati (consulenza sport + tech). Il Worker crea anche la
-- tabella a runtime con CREATE TABLE IF NOT EXISTS, come per gli elaborati.
CREATE TABLE IF NOT EXISTS gestione_casi (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  client TEXT NOT NULL,
  type TEXT NOT NULL,
  profile TEXT NOT NULL DEFAULT '',
  event_date TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'bozza',
  plan TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS gestione_casi_owner_updated
  ON gestione_casi (owner, updated_at DESC);
