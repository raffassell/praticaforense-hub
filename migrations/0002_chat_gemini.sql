CREATE TABLE IF NOT EXISTS agent_chat_turns (
  seq INTEGER PRIMARY KEY,
  id TEXT NOT NULL,
  owner TEXT NOT NULL,
  conversation TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT,
  UNIQUE (owner, id)
);

CREATE INDEX IF NOT EXISTS agent_chat_history
  ON agent_chat_turns (owner, conversation, seq);
