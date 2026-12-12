// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://vyklizeni4u.cz',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
  prefetch: {
    prefetchAll: false,
    defaultStrategy: 'hover',
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(dekujeme|404)\/?$/.test(page),
      changefreq: 'weekly',
      i18n: undefined,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
