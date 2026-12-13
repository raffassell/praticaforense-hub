CREATE TABLE IF NOT EXISTS agent_requests (
  day TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS agent_drafts (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'discarded')),
  answer TEXT NOT NULL,
  term TEXT NOT NULL,
  category TEXT NOT NULL,
  definition TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS agent_published_term
  ON agent_drafts (term COLLATE NOCASE) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS agent_drafts_status ON agent_drafts (status, owner, created_at);
