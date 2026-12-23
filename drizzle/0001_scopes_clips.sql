ALTER TABLE articles ADD COLUMN scope TEXT NOT NULL DEFAULT 'महाराष्ट्र';
--> statement-breakpoint
CREATE TABLE clips (id TEXT PRIMARY KEY, issue_id TEXT NOT NULL REFERENCES issues(id), page INTEGER NOT NULL, title TEXT NOT NULL, image TEXT NOT NULL, x REAL NOT NULL, y REAL NOT NULL, w REAL NOT NULL, h REAL NOT NULL, status TEXT NOT NULL DEFAULT 'draft', regions TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX clips_issue ON clips(issue_id,page,status);
