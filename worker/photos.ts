/** Fotky z formuláře: kontrola a uložení do R2 nebo Cloudinary (podle PHOTO_STORAGE). */

export interface Photo {
  name: string;
  type: string;
  data: Uint8Array;
}

export const MAX_PHOTOS = 10;
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
  'image/heif': 'heif',
};

export async function readPhotos(form: FormData): Promise<Photo[]> {
  const photos: Photo[] = [];
  for (const f of form.getAll('photos')) {
    if (typeof f === 'string' || !TYPES[f.type] || f.size === 0 || f.size > MAX_PHOTO_BYTES) continue;
    photos.push({ name: `foto-${photos.length + 1}.${TYPES[f.type]}`, type: f.type, data: new Uint8Array(await f.arrayBuffer()) });
    if (photos.length === MAX_PHOTOS) break;
  }
  return photos;
}

export type Storage = 'r2' | 'cloudinary' | '';

export function photoStorage(env: Env): Storage {
  const want = (env.PHOTO_STORAGE || '').toLowerCase();
  if (want === 'r2' && env.PHOTOS) return 'r2';
  if (want === 'cloudinary' && env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) return 'cloudinary';
  return '';
}

/** Uloží fotky; vrací klíče v R2 nebo URL v Cloudinary. */
export async function storePhotos(env: Env, leadId: string, photos: Photo[]): Promise<string[]> {
  const storage = photoStorage(env);
  if (!photos.length || !storage) return [];
  const month = new Date().toISOString().slice(0, 7);
  const refs: string[] = [];
  for (const p of photos) {
    if (storage === 'r2') {
      const key = `leads/${month}/${leadId}/${p.name}`;
      await env.PHOTOS.put(key, p.data, { httpMetadata: { contentType: p.type } });
      refs.push(key);
    } else {
      refs.push(await uploadToCloudinary(env, `vyklizeni4u/leads/${month}/${leadId}`, p));
    }
  }
  return refs;
}

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

/** Podpis Cloudinary: SHA-1 z abecedně seřazených parametrů + API secret. */
export async function cloudinarySignature(params: Record<string, string>, secret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return hex(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(toSign + secret)));
}

async function uploadToCloudinary(env: Env, folder: string, p: Photo): Promise<string> {
  const params = { folder, public_id: p.name.replace(/\.\w+$/, ''), timestamp: String(Math.floor(Date.now() / 1000)) };
  const body = new FormData();
  for (const [k, v] of Object.entries(params)) body.set(k, v);
  body.set('api_key', env.CLOUDINARY_API_KEY);
  body.set('signature', await cloudinarySignature(params, env.CLOUDINARY_API_SECRET!));
  body.set('file', new Blob([p.data], { type: p.type }), p.name);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME)}/image/upload`, {
    method: 'POST',
    body,
  });
  const res = (await r.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!r.ok || !res.secure_url) throw new Error(`Cloudinary ${r.status}: ${res.error?.message ?? 'upload selhal'}`);
  return res.secure_url;
}
