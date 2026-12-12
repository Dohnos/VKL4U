#!/usr/bin/env node
/**
 * Vygeneruje wrangler.deploy.jsonc pro nasazení z wrangler.jsonc podle proměnných prostředí
 * (v GitHub Actions jde o Variables/Secrets repozitáře):
 *
 *   CUSTOM_DOMAIN          vlastní doména (např. vyklizeni4u.cz) → připojí se k Workeru
 *   NOTIFY_EMAIL           kam posílat poptávky e-mailem (ověřená adresa v Email Routing); prázdné = bez e-mailu
 *   MAIL_FROM              odesílatel (výchozí web@<doména>)
 *   PHOTO_STORAGE          r2 | cloudinary | prázdné (fotky jen jako přílohy e-mailu)
 *   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY   pro PHOTO_STORAGE=cloudinary
 *   CLOUDINARY_API_SECRET, TURNSTILE_SECRET     tajné → .wrangler/deploy-secrets.json (pro --secrets-file)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const env = (k) => (process.env[k] ?? '').trim();
// wrangler.jsonc má komentáře jen na samostatných řádcích
const src = readFileSync('wrangler.jsonc', 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
const cfg = JSON.parse(src);

const domain = env('CUSTOM_DOMAIN').replace(/^https?:\/\//, '').replace(/\/.*$/, '');
const host = domain || 'vyklizeni4u.cz';
const notify = env('NOTIFY_EMAIL');
const storage = env('PHOTO_STORAGE').toLowerCase();

if (domain) cfg.routes = [{ pattern: domain, custom_domain: true }];

if (notify) cfg.send_email = [{ name: 'MAILER', destination_address: notify }];
else delete cfg.send_email;

if (storage !== 'r2') delete cfg.r2_buckets;

cfg.vars = {
  PHOTO_STORAGE: storage,
  NOTIFY_EMAIL: notify,
  MAIL_FROM: env('MAIL_FROM') || `web@${host}`,
  SITE_HOST: host,
  CLOUDINARY_CLOUD_NAME: env('CLOUDINARY_CLOUD_NAME'),
  CLOUDINARY_API_KEY: env('CLOUDINARY_API_KEY'),
};

writeFileSync('wrangler.deploy.jsonc', JSON.stringify(cfg, null, 2) + '\n');

const secrets = Object.fromEntries(
  ['CLOUDINARY_API_SECRET', 'TURNSTILE_SECRET'].map((k) => [k, env(k)]).filter(([, v]) => v),
);
mkdirSync('.wrangler', { recursive: true });
writeFileSync('.wrangler/deploy-secrets.json', JSON.stringify(secrets));

console.log(
  [
    `Doména: ${domain || '(jen *.workers.dev)'}`,
    `E-mail s poptávkou: ${notify || 'vypnuto'}`,
    `Fotky: ${storage || 'jen přílohy e-mailu'}`,
    `Tajné hodnoty: ${Object.keys(secrets).join(', ') || 'žádné'}`,
  ].join('\n'),
);
