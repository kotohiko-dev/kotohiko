ALTER TABLE interest ADD COLUMN token TEXT;
ALTER TABLE interest ADD COLUMN sent_at TEXT;
ALTER TABLE interest ADD COLUMN confirmed_at TEXT;
CREATE INDEX interest_token ON interest (token);
