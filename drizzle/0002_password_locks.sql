CREATE TABLE IF NOT EXISTS password_locks (
  kind TEXT PRIMARY KEY CHECK(kind IN ('site','admin')),
  salt TEXT NOT NULL,
  digest TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
