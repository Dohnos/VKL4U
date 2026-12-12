// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * SITE_URL a BASE_PATH nastavuje GitHub Action:
 *  - s vlastní doménou:  SITE_URL=https://vyklizeni4u.cz, BASE_PATH=/
 *  - bez domény:         SITE_URL=https://dohnos.github.io, BASE_PATH=/VKL4U
 */
const SITE_URL = process.env.SITE_URL || 'https://vyklizeni4u.cz';
const BASE_PATH = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');

/**
 * Při nasazení do podsložky doplní BASE_PATH ke všem kořenovým odkazům v HTML.
 * @returns {import('astro').AstroIntegration}
 */
function basePathLinks() {
  return {
    name: 'base-path-links',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        if (BASE_PATH === '/') return;
        const root = fileURLToPath(dir);
        const base = BASE_PATH.slice(0, -1); // /VKL4U
        /** @param {string} d */
        const walk = async (d) => {
          for (const e of await readdir(d, { withFileTypes: true })) {
            const p = join(d, e.name);
            if (e.isDirectory()) await walk(p);
            else if (e.name.endsWith('.html')) {
              const html = await readFile(p, 'utf8');
              const out = html.replace(/\b(href|src|action)="\/(?!\/)/g, (m, attr, offset) =>
                html.startsWith(`${base}/`, offset + attr.length + 2) ? m : `${attr}="${base}/`,
              );
              if (out !== html) await writeFile(p, out);
            }
          }
        };
        await walk(root);
      },
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(dekujeme|404)\/?$/.test(page),
      changefreq: 'weekly',
    }),
    basePathLinks(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
