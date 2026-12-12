-- D1 schéma pro poptávky: wrangler d1 execute vyklizeni4u-leads --file=cloudflare/schema.sql
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  service TEXT, city TEXT, address TEXT, size TEXT, floor TEXT, lift INTEGER,
  valuables TEXT, timing TEXT, note TEXT,
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, contact_via TEXT,
  estimate TEXT, source TEXT, page TEXT, utm TEXT,
  photos TEXT, -- JSON pole klíčů v R2
  status TEXT NOT NULL DEFAULT 'new',
  ip TEXT
);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at DESC);
