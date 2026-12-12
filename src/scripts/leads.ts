/**
 * Odeslání poptávky do databáze.
 * PUBLIC_LEADS_PROVIDER = demo | firebase | cloudflare
 *  - firebase:   Firestore (kolekce "leads") + Storage (fotky) přes REST API, bez SDK → minimum JS
 *  - cloudflare: Worker (D1 + R2), viz /cloudflare
 *  - demo:       nic se neodešle, jen simulace (pro vývoj)
 */
export interface Lead {
  id: string;
  createdAt: string;
  service: string;
  city: string;
  address: string;
  size: string;
  floor: string;
  lift: boolean;
  valuables: string;
  timing: string;
  note: string;
  name: string;
  phone: string;
  email: string;
  contactVia: string;
  estimate: string;
  source: string;
  page: string;
  utm: string;
  photos: string[];
  status: 'new';
}

const env = import.meta.env;
const provider = (env.PUBLIC_LEADS_PROVIDER || 'demo') as 'demo' | 'firebase' | 'cloudflare';

/** Zmenší fotku na max 1600 px a převede na JPEG (rychlejší upload z mobilu). */
export async function compressImage(file: File, max = 1600, quality = 0.8): Promise<Blob> {
  if (!file.type.startsWith('image/')) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((res) => canvas.toBlob((b) => res(b ?? file), 'image/jpeg', quality));
  } catch {
    return file;
  }
}

// ───────────── Firebase (REST) ─────────────
function toFirestore(value: unknown): Record<string, unknown> {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestore) } };
  return { stringValue: String(value) };
}

async function firebaseUpload(lead: Lead, photos: Blob[]): Promise<string[]> {
  const bucket = env.PUBLIC_FIREBASE_STORAGE_BUCKET;
  if (!bucket || !photos.length) return [];
  const paths: string[] = [];
  for (const [i, blob] of photos.entries()) {
    const path = `leads/${lead.id}/foto-${i + 1}.jpg`;
    const r = await fetch(`https://firebasestorage.googleapis.com/v0/b/${bucket}/o?name=${encodeURIComponent(path)}`, {
      method: 'POST',
      headers: { 'Content-Type': blob.type || 'image/jpeg' },
      body: blob,
    });
    if (r.ok) paths.push(path);
  }
  return paths;
}

async function firebaseSave(lead: Lead) {
  const { PUBLIC_FIREBASE_PROJECT_ID: pid, PUBLIC_FIREBASE_API_KEY: key } = env;
  if (!pid || !key) throw new Error('Firebase není nakonfigurován (PUBLIC_FIREBASE_PROJECT_ID / API_KEY).');
  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(lead)) fields[k] = toFirestore(v);
  fields.createdAt = { timestampValue: lead.createdAt };
  const r = await fetch(
    `https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents/leads?documentId=${lead.id}&key=${key}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) },
  );
  if (!r.ok) throw new Error(`Firestore ${r.status}`);
}

// ───────────── Cloudflare Worker ─────────────
async function cloudflareSave(lead: Lead, photos: Blob[], turnstile?: string) {
  const endpoint = env.PUBLIC_CF_LEADS_ENDPOINT;
  if (!endpoint) throw new Error('Chybí PUBLIC_CF_LEADS_ENDPOINT.');
  const fd = new FormData();
  fd.set('lead', JSON.stringify(lead));
  if (turnstile) fd.set('cf-turnstile-response', turnstile);
  photos.forEach((p, i) => fd.append('photos', p, `foto-${i + 1}.jpg`));
  const r = await fetch(endpoint, { method: 'POST', body: fd });
  if (!r.ok) throw new Error(`Worker ${r.status}`);
}

export async function submitLead(lead: Lead, files: File[], turnstile?: string): Promise<void> {
  const photos = await Promise.all(files.slice(0, 10).map((f) => compressImage(f)));
  if (provider === 'firebase') {
    lead.photos = await firebaseUpload(lead, photos);
    await firebaseSave(lead);
  } else if (provider === 'cloudflare') {
    await cloudflareSave(lead, photos, turnstile);
  } else {
    console.info('[DEMO] Poptávka by byla odeslána:', lead, `${photos.length} fotek`);
    await new Promise((r) => setTimeout(r, 700));
  }
}

export const leadsProvider = provider;
