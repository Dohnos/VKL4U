/** Validace a uložení poptávky do D1. */

const LIMITS = {
  service: 80,
  city: 80,
  address: 200,
  size: 40,
  floor: 40,
  valuables: 10,
  timing: 40,
  note: 2000,
  name: 100,
  phone: 20,
  email: 120,
  contactVia: 20,
  estimate: 200,
  source: 200,
  page: 200,
  utm: 300,
} as const;

export type Lead = Record<keyof typeof LIMITS, string> & { id: string; ref: string; lift: boolean; country: string };

const clean = (v: unknown, max: number, multiline = false) =>
  (typeof v === 'string' ? v : '')
    .replace(multiline ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max);

/** Vrátí očištěnou poptávku, nebo text chyby. */
export function parseLead(raw: unknown, country: string): Lead | string {
  if (!raw || typeof raw !== 'object') return 'invalid';
  const r = raw as Record<string, unknown>;
  const out = {} as Record<keyof typeof LIMITS, string>;
  for (const [k, max] of Object.entries(LIMITS) as [keyof typeof LIMITS, number][]) out[k] = clean(r[k], max, k === 'note');

  if (!out.name) return 'name';
  if (!/^\+?[0-9 ]{9,20}$/.test(out.phone) || out.phone.replace(/\D/g, '').length < 9) return 'phone';
  if (out.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) return 'email';
  if (!out.service) return 'service';
  if (out.page && !out.page.startsWith('/')) out.page = '';

  const id = crypto.randomUUID();
  return { ...out, id, ref: `V4U-${id.slice(0, 6).toUpperCase()}`, lift: r.lift === true, country };
}

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    ref TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    status TEXT NOT NULL DEFAULT 'new',
    service TEXT, city TEXT, address TEXT, size TEXT, floor TEXT, lift INTEGER,
    valuables TEXT, timing TEXT, note TEXT,
    name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, contact_via TEXT, estimate TEXT,
    source TEXT, page TEXT, utm TEXT, country TEXT,
    photo_count INTEGER NOT NULL DEFAULT 0,
    photo_storage TEXT,
    photos TEXT NOT NULL DEFAULT '[]',
    emailed INTEGER NOT NULL DEFAULT 0,
    notify_error TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at DESC)`,
];

let schemaReady: Promise<unknown> | null = null;
/** Tabulku založí při prvním požadavku (stačí jednou za běh Workeru), takže nejsou potřeba migrace. */
export const ensureSchema = (db: D1Database) =>
  (schemaReady ??= db.batch(SCHEMA.map((s) => db.prepare(s))).catch((e) => {
    schemaReady = null;
    throw e;
  }));

export async function insertLead(db: D1Database, l: Lead, photoCount: number) {
  await ensureSchema(db);
  await db
    .prepare(
      `INSERT INTO leads (id, ref, service, city, address, size, floor, lift, valuables, timing, note,
        name, phone, email, contact_via, estimate, source, page, utm, country, photo_count)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .bind(
      l.id, l.ref, l.service, l.city, l.address, l.size, l.floor, l.lift ? 1 : 0, l.valuables, l.timing, l.note,
      l.name, l.phone, l.email, l.contactVia, l.estimate, l.source, l.page, l.utm, l.country, photoCount,
    )
    .run();
}
