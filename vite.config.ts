import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { validate } from './scripts/validate.mjs';

// Fail fast on bad content before anything renders.
const site = JSON.parse(fs.readFileSync(new URL('./content/site.json', import.meta.url), 'utf8'));
validate(site);

// Project pages are not linked from the homepage, so the crawler needs them listed.
const workPages = site.projects.map((p: { slug: string }) => ({ path: `/work/${p.slug}/` }));

/** Serves the Vercel functions in api/ during `vite dev`, with env from .env.local. */
const devApi = (): Plugin => ({
  name: 'dev-api',
  apply: 'serve',
  configureServer(server) {
    Object.assign(process.env, loadEnv('development', process.cwd(), ''));
    for (const name of ['story', 'tracker']) server.middlewares.use(`/api/${name}`, async (req, res) => {
      try {
        const mod = await server.ssrLoadModule(`/api/${name}.ts`);
        const handler = mod[req.method ?? 'GET'];
        if (!handler) { res.statusCode = 405; res.end(); return; }
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const headers = new Headers();
        for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
        const body = req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks);
        const out: Response = await handler(new Request(`http://localhost${req.originalUrl}`, { method: req.method, headers, body }));
        res.statusCode = out.status;
        out.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(Buffer.from(await out.arrayBuffer()));
      } catch (e) {
        server.config.logger.error(String(e));
        res.statusCode = 500; res.end();
      }
    });
  },
});

export default defineConfig({
  server: { port: 3000 },
  // `@/` is the shadcn/ui alias, used by the private tracker's components.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Keep bundled chunks apart from the hand-authored files in public/assets.
  build: { assetsDir: '_build' },
  plugins: [
    devApi(),
    tailwindcss(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
        failOnError: true,
        // Only crawl app pages; files under public/ (assets, LICENSE) are copied as-is.
        filter: ({ path }) => !path.startsWith('/assets/') && !/\.[a-z0-9]+$/i.test(path.replace(/\/$/, '')) && path !== '/LICENSE',
      },
      pages: [...workPages, { path: '/writing/' }, { path: '/tracker/' }, { path: '/404/', prerender: { enabled: true, outputPath: '/404.html' } }],
    }),
    viteReact(),
  ],
});
