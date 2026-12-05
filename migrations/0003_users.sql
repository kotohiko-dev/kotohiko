CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  bsky_did TEXT NOT NULL UNIQUE,
  bsky_handle TEXT NOT NULL,
  app_password_enc TEXT NOT NULL,
  x_user_id TEXT UNIQUE,
  x_username TEXT,
  status TEXT NOT NULL DEFAULT 'pending_x',
  last_id TEXT,
  failure TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE posts ADD COLUMN user_id INTEGER;
