CREATE TABLE articles (id TEXT PRIMARY KEY, title TEXT NOT NULL, summary TEXT NOT NULL, body TEXT NOT NULL, category TEXT NOT NULL, district TEXT NOT NULL, media TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft', breaking INTEGER NOT NULL DEFAULT 0, author TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, published_at TEXT, views INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE issues (id TEXT PRIMARY KEY, title TEXT NOT NULL, district TEXT NOT NULL, date TEXT NOT NULL, pdf TEXT NOT NULL, cover TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE roles (email TEXT PRIMARY KEY, role TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE ads (id TEXT PRIMARY KEY, title TEXT NOT NULL, image TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1);
--> statement-breakpoint
CREATE TABLE assets (id TEXT PRIMARY KEY, mime TEXT NOT NULL, size INTEGER NOT NULL, author TEXT NOT NULL, created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX article_filter ON articles(status,district,category,published_at);
--> statement-breakpoint
CREATE INDEX issue_filter ON issues(district,date);
