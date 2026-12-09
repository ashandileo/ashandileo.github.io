import fs from 'node:fs';
import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { validate } from './scripts/validate.mjs';

// Fail fast on bad content before anything renders.
const site = JSON.parse(fs.readFileSync(new URL('./content/site.json', import.meta.url), 'utf8'));
validate(site);

// Project pages are not linked from the homepage, so the crawler needs them listed.
const workPages = site.projects.map((p: { slug: string }) => ({ path: `/work/${p.slug}/` }));

export default defineConfig({
  server: { port: 3000 },
  // Keep bundled chunks apart from the hand-authored files in public/assets.
  build: { assetsDir: '_build' },
  plugins: [
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
        failOnError: true,
        // Only crawl app pages; files under public/ (assets, LICENSE) are copied as-is.
        filter: ({ path }) => !path.startsWith('/assets/') && !/\.[a-z0-9]+$/i.test(path.replace(/\/$/, '')) && path !== '/LICENSE',
      },
      pages: [...workPages, { path: '/writing/' }, { path: '/404/', prerender: { enabled: true, outputPath: '/404.html' } }],
    }),
    viteReact(),
  ],
});
