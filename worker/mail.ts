/** E-mail s poptávkou přes Cloudflare Email Routing (vazba send_email). Bez knihoven – MIME ručně. */
import { EmailMessage } from 'cloudflare:email';
import type { Lead } from './lead';
import type { Photo } from './photos';

const MAX_ATTACH_BYTES = 15 * 1024 * 1024; // limit zprávy je 25 MiB, base64 přidá třetinu

const utf8 = new TextEncoder();

function base64(bytes: Uint8Array, wrap = true) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const b = btoa(bin);
  return wrap ? b.replace(/.{1,76}/g, '$&\r\n').trimEnd() : b;
}

/** Hlavička s diakritikou (RFC 2047), rozdělená po kouscích do 75 znaků. */
export function encodeHeader(s: string) {
  if (/^[\x20-\x7e]*$/.test(s)) return s;
  const words: string[] = [];
  let chunk = '';
  for (const ch of s) {
    if (utf8.encode(chunk + ch).length > 42) {
      words.push(chunk);
      chunk = '';
    }
    chunk += ch;
  }
  if (chunk) words.push(chunk);
  return words.map((w) => `=?UTF-8?B?${base64(utf8.encode(w), false)}?=`).join('\r\n ');
}

interface Mail {
  from: string;
  fromName: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  attachments?: Photo[];
  domain: string;
}

export function buildMime(m: Mail) {
  const boundary = `v4u-${crypto.randomUUID()}`;
  const head = [
    `From: ${encodeHeader(m.fromName)} <${m.from}>`,
    `To: <${m.to}>`,
    ...(m.replyTo ? [`Reply-To: <${m.replyTo}>`] : []),
    `Subject: ${encodeHeader(m.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${m.domain}>`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
  ];
  const parts = [
    [
      `--${boundary}`,
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      base64(utf8.encode(m.text)),
    ].join('\r\n'),
    ...(m.attachments ?? []).map((a) =>
      [
        `--${boundary}`,
        `Content-Type: ${a.type}; name="${a.name}"`,
        `Content-Disposition: attachment; filename="${a.name}"`,
        'Content-Transfer-Encoding: base64',
        '',
        base64(a.data),
      ].join('\r\n'),
    ),
  ];
  return `${head.join('\r\n')}\r\n\r\n${parts.join('\r\n')}\r\n--${boundary}--\r\n`;
}

const pragueTime = (d = new Date()) =>
  new Intl.DateTimeFormat('cs-CZ', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Prague' }).format(d);

export function leadText(l: Lead, host: string, photos: Photo[], attached: number, storage: string, refs: string[]) {
  const row = (label: string, v: string) => (v ? `${(label + ':').padEnd(22)}${v}` : null);
  const photoLine = !photos.length
    ? 'bez fotek'
    : [
        `${photos.length} ks`,
        attached ? `${attached} v příloze` : '',
        refs.length ? `uloženo v ${storage === 'r2' ? 'R2' : 'Cloudinary'}` : '',
      ]
        .filter(Boolean)
        .join(', ');
  return [
    `Nová poptávka ${l.ref} – ${pragueTime()}`,
    '',
    row('Služba', l.service),
    row('Město', l.city),
    row('Adresa', l.address),
    row('Velikost', l.size),
    row('Patro', l.floor ? `${l.floor}${l.lift ? ' (výtah)' : ' (bez výtahu)'}` : ''),
    row('Starožitnosti/retro', l.valuables),
    row('Termín', l.timing),
    row('Odhad z kalkulačky', l.estimate),
    '',
    row('Jméno', l.name),
    row('Telefon', l.phone),
    row('E-mail', l.email),
    row('Preferovaný kontakt', l.contactVia),
    '',
    l.note ? `Poznámka:\n${l.note}\n` : '',
    row('Fotky', photoLine),
    ...(storage === 'cloudinary' ? refs.map((u) => `  ${u}`) : []),
    '',
    row('Stránka', l.page ? `https://${host}${l.page}` : ''),
    row('Odkud přišel', l.source),
    row('Kampaň', l.utm),
  ]
    .filter((x): x is string => x !== null)
    .filter((x, i, a) => x !== '' || (i > 0 && a[i - 1] !== ''))
    .join('\n')
    .trim();
}

export async function sendLeadMail(env: Env, l: Lead, photos: Photo[], storage: string, refs: string[]) {
  if (!env.MAILER || !env.NOTIFY_EMAIL || !env.MAIL_FROM) return false;
  let size = 0;
  const attachments = photos.filter((p) => (size += p.data.length) <= MAX_ATTACH_BYTES);
  const raw = buildMime({
    from: env.MAIL_FROM,
    fromName: 'Web Vyklizeni4U',
    to: env.NOTIFY_EMAIL,
    replyTo: l.email || undefined,
    subject: `Poptávka ${l.ref}: ${l.service} – ${l.city || 'město neuvedeno'} – ${l.name}`,
    text: leadText(l, env.SITE_HOST, photos, attachments.length, storage, refs),
    attachments,
    domain: env.MAIL_FROM.split('@')[1] || env.SITE_HOST,
  });
  await env.MAILER.send(new EmailMessage(env.MAIL_FROM, env.NOTIFY_EMAIL, raw));
  return true;
}
