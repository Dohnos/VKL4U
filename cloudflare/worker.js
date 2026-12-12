/**
 * Cloudflare Worker – příjem poptávek z webu vyklizeni4u.cz
 * POST /api/leads  (multipart: lead=JSON, photos[]=jpg, cf-turnstile-response)
 * Ukládá do D1 (tabulka leads) a fotky do R2.
 */
const MAX_PHOTOS = 10;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

const cors = (env) => ({
  'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
});
const json = (env, body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(env) } });
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors(env) });
    if (request.method !== 'POST' || !url.pathname.endsWith('/api/leads')) return json(env, { error: 'not_found' }, 404);

    const form = await request.formData();
    const ip = request.headers.get('CF-Connecting-IP') || '';

    if (env.TURNSTILE_SECRET) {
      const token = form.get('cf-turnstile-response');
      const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(token || ''), remoteip: ip }),
      }).then((r) => r.json());
      if (!v.success) return json(env, { error: 'captcha' }, 400);
    }

    let lead;
    try { lead = JSON.parse(String(form.get('lead'))); } catch { return json(env, { error: 'bad_json' }, 400); }
    const name = str(lead.name, 100).trim();
    const phone = str(lead.phone, 20).trim();
    if (!name || phone.replace(/\D/g, '').length < 9) return json(env, { error: 'invalid' }, 400);
    const id = /^[a-z0-9-]{8,64}$/i.test(lead.id) ? lead.id : crypto.randomUUID();

    const photos = [];
    for (const [i, file] of form.getAll('photos').slice(0, MAX_PHOTOS).entries()) {
      if (typeof file === 'string' || file.size > MAX_PHOTO_BYTES || !file.type.startsWith('image/')) continue;
      const key = `leads/${id}/foto-${i + 1}.jpg`;
      await env.PHOTOS.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
      photos.push(key);
    }

    await env.DB.prepare(
      `INSERT INTO leads (id, created_at, service, city, address, size, floor, lift, valuables, timing, note,
        name, phone, email, contact_via, estimate, source, page, utm, photos, status, ip)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'new', ?)`,
    ).bind(
      id, new Date().toISOString(), str(lead.service, 80), str(lead.city, 80), str(lead.address, 200),
      str(lead.size, 40), str(lead.floor, 40), lead.lift ? 1 : 0, str(lead.valuables, 10), str(lead.timing, 40),
      str(lead.note, 2000), name, phone, str(lead.email, 120), str(lead.contactVia, 20), str(lead.estimate, 200),
      str(lead.source, 200), str(lead.page, 200), str(lead.utm, 300), JSON.stringify(photos), ip,
    ).run();

    if (env.NOTIFY_WEBHOOK) {
      // Volitelné upozornění (Slack/Make/Zapier/Telegram přes webhook)
      await fetch(env.NOTIFY_WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: `Nová poptávka: ${lead.service} – ${lead.city} – ${name} ${phone}` }),
      }).catch(() => {});
    }
    return json(env, { ok: true, id });
  },
};
