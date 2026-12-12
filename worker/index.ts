/**
 * Cloudflare Worker webu vyklizeni4u.cz
 *   POST /api/lead    poptávka z formuláře (multipart: lead=JSON, photos=obrázky, cf-turnstile-response)
 *   GET  /api/status  co je zapnuté (databáze, fotky, e-mail, Turnstile) – pro kontrolu nastavení
 * Vše ostatní jsou statické stránky z dist/ (obsluhuje je Cloudflare bez spuštění Workeru).
 */
import { insertLead, parseLead } from './lead';
import { sendLeadMail } from './mail';
import { photoStorage, readPhotos, storePhotos, type Photo } from './photos';
import type { Lead } from './lead';

const MAX_BODY = 45 * 1024 * 1024;

const json = (body: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });

async function verifyTurnstile(secret: string, token: string, ip: string) {
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const res = (await r.json().catch(() => ({}))) as { success?: boolean };
  return res.success === true;
}

/** Po odpovědi návštěvníkovi: uložit fotky, poslat e-mail, zapsat výsledek do databáze. */
async function afterSave(env: Env, lead: Lead, photos: Photo[]) {
  const storage = photoStorage(env);
  let refs: string[] = [];
  const errors: string[] = [];
  try {
    refs = await storePhotos(env, lead.id, photos);
  } catch (e) {
    errors.push(`fotky: ${(e as Error).message}`);
  }
  let emailed = false;
  try {
    emailed = await sendLeadMail(env, lead, photos, storage, refs);
  } catch (e) {
    errors.push(`e-mail: ${(e as Error).message}`);
  }
  if (errors.length) console.error(`Poptávka ${lead.ref}:`, errors.join(' | '));
  await env.DB.prepare('UPDATE leads SET photos = ?, photo_storage = ?, emailed = ?, notify_error = ? WHERE id = ?')
    .bind(JSON.stringify(refs), refs.length ? storage : null, emailed ? 1 : 0, errors.join(' | ') || null, lead.id)
    .run();
}

async function handleLead(req: Request, env: Env, ctx: ExecutionContext) {
  const url = new URL(req.url);
  const origin = req.headers.get('Origin');
  if (origin && new URL(origin).host !== url.host) return json({ error: 'origin' }, 403);
  if (Number(req.headers.get('Content-Length') || 0) > MAX_BODY) return json({ error: 'too_large' }, 413);

  const ip = req.headers.get('CF-Connecting-IP') || 'local';
  if (env.LIMITER && !(await env.LIMITER.limit({ key: ip })).success) return json({ error: 'rate' }, 429);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  // Past na roboty: vyplněné skryté pole → tváříme se, že je vše v pořádku, ale nic neukládáme
  if (String(form.get('website') || '')) return json({ ok: true, ref: 'V4U-000000' });

  if (env.TURNSTILE_SECRET) {
    const token = String(form.get('cf-turnstile-response') || '');
    if (!token || !(await verifyTurnstile(env.TURNSTILE_SECRET, token, ip))) return json({ error: 'captcha' }, 400);
  }

  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get('lead') || ''));
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const country = String((req as Request & { cf?: { country?: string } }).cf?.country ?? '');
  const lead = parseLead(raw, country);
  if (typeof lead === 'string') return json({ error: 'invalid', field: lead }, 400);

  const photos = await readPhotos(form);
  await insertLead(env.DB, lead, photos.length);
  ctx.waitUntil(afterSave(env, lead, photos).catch((e) => console.error(`Poptávka ${lead.ref}: dokončení selhalo`, e)));
  return json({ ok: true, ref: lead.ref });
}

export default {
  async fetch(req, env, ctx) {
    const { pathname } = new URL(req.url);
    if (pathname === '/api/lead' || pathname === '/api/lead/') {
      if (req.method !== 'POST') return json({ error: 'method' }, 405, { Allow: 'POST' });
      try {
        return await handleLead(req, env, ctx);
      } catch (e) {
        console.error('Chyba při ukládání poptávky', e);
        return json({ error: 'server' }, 500);
      }
    }
    if (pathname === '/api/status' || pathname === '/api/status/') {
      return json({
        ok: true,
        database: Boolean(env.DB),
        photos: photoStorage(env) || 'jen-priloha-emailu',
        email: Boolean(env.MAILER && env.NOTIFY_EMAIL),
        turnstile: Boolean(env.TURNSTILE_SECRET),
      });
    }
    if (pathname.startsWith('/api/')) return json({ error: 'not_found' }, 404);
    return env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;
