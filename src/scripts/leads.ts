/**
 * Odeslání poptávky na Cloudflare Worker (POST /api/lead). Worker ji uloží do D1, fotky do R2/Cloudinary
 * a pošle e-mail. Bez PUBLIC_LEADS_API (např. náhled na GitHub Pages) běží formulář v demo režimu.
 */
import { withBase } from '@/config/site';

export interface Lead {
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
}

const API = import.meta.env.PUBLIC_LEADS_API;
export const apiEnabled = Boolean(API);

export class LeadError extends Error {
  constructor(public code: string) {
    super(code);
  }
}

/** Zmenší fotku na max 1600 px a převede na JPEG (rychlejší upload z mobilu, menší e-mail). */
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

/** Odešle poptávku; vrací číslo poptávky (např. V4U-1A2B3C). */
export async function submitLead(lead: Lead, files: File[], extra: Record<string, string> = {}): Promise<string> {
  const photos = await Promise.all(files.slice(0, 10).map((f) => compressImage(f)));
  if (!API) {
    console.info('[DEMO] Poptávka by byla odeslána:', lead, `${photos.length} fotek`);
    await new Promise((r) => setTimeout(r, 600));
    return 'DEMO';
  }
  const body = new FormData();
  body.set('lead', JSON.stringify(lead));
  for (const [k, v] of Object.entries(extra)) body.set(k, v);
  photos.forEach((p, i) => body.append('photos', p, `foto-${i + 1}.jpg`));

  const r = await fetch(API.startsWith('/') ? withBase(API) : API, { method: 'POST', body });
  const res = (await r.json().catch(() => ({}))) as { ok?: boolean; ref?: string; error?: string };
  if (!r.ok || !res.ok) throw new LeadError(res.error ?? `http_${r.status}`);
  return res.ref ?? '';
}
