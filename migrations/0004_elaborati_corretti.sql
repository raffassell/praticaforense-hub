-- Elaborati corretti privati: metadati/testi e pagine originali compresse.
-- Le pagine sono divise in chunk base64 per restare sotto i limiti di riga D1.
CREATE TABLE IF NOT EXISTS elaborati_corretti (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  title TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('Atto', 'Parere')),
  subject TEXT NOT NULL CHECK (subject IN ('Civile', 'Penale', 'Amministrativo', 'Altro')),
  exam_date TEXT NOT NULL DEFAULT '',
  grade TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'bozza' CHECK (status IN ('bozza', 'elaborato', 'salvato')),
  keep_originals INTEGER NOT NULL DEFAULT 1 CHECK (keep_originals IN (0, 1)),
  transcription TEXT NOT NULL DEFAULT '',
  corrections TEXT NOT NULL DEFAULT '',
  mistakes TEXT NOT NULL DEFAULT '',
  clean_version TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  uncertain TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS elaborati_owner_updated
  ON elaborati_corretti (owner, updated_at DESC);

CREATE TABLE IF NOT EXISTS elaborati_pagine (
  id TEXT PRIMARY KEY,
  elaborato_id TEXT NOT NULL REFERENCES elaborati_corretti(id) ON DELETE CASCADE,
  owner TEXT NOT NULL,
  position INTEGER NOT NULL,
  filename TEXT NOT NULL,
  mime TEXT NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp', 'application/pdf')),
  byte_size INTEGER NOT NULL,
  chunk_count INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (elaborato_id, position)
);
CREATE INDEX IF NOT EXISTS elaborati_pagine_owner
  ON elaborati_pagine (owner, elaborato_id, position);

CREATE TABLE IF NOT EXISTS elaborati_chunk (
  page_id TEXT NOT NULL REFERENCES elaborati_pagine(id) ON DELETE CASCADE,
  owner TEXT NOT NULL,
  idx INTEGER NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (page_id, idx)
);
CREATE INDEX IF NOT EXISTS elaborati_chunk_owner
  ON elaborati_chunk (owner, page_id, idx);
