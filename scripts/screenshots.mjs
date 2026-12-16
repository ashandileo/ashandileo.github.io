import fs from 'node:fs';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';
import { root } from './paths.mjs';

// Run after `npm run build`. Serves dist/client with `vite preview` on a free port and
// saves screenshots of the real site to .preview/ (gitignored). Never touches public/.
const out = new URL('../.preview/', import.meta.url);
if (!fs.existsSync(new URL('../dist/client/index.html', import.meta.url))) throw new Error('dist/client is missing. Run npm run build first.');
fs.mkdirSync(out, { recursive: true });

const port = await new Promise((resolve, reject) => {
  const server = net.createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => resolve(port)); });
});
const preview = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore' });
const base = `http://127.0.0.1:${port}`;
for (let i = 0; ; i++) {
  try { if ((await fetch(base)).ok) break; } catch { /* not up yet */ }
  if (i > 60) { preview.kill(); throw new Error('vite preview did not start'); }
  await new Promise(resolve => setTimeout(resolve, 250));
}

const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
try {
  const pages = [['home', '/'], ['work-teazzi', '/work/teazzi/'], ['work-side', '/work/shopbot-assistant/'], ['writing', '/writing/'], ['credits', '/credits/'], ['not-found', '/does-not-exist']];
  for (const [device, viewport] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    for (const [name, url] of pages) {
      await page.goto(base + url);
      await page.waitForTimeout(800);
      if (name === 'home') {
        // Slides animate in on scroll, so a full-page capture shows unrevealed slides as blank.
        // Capture each slide in its own viewport after scrolling to it.
        const ids = await page.$$eval('[data-slide]', els => els.map(el => el.id));
        for (const id of ids) {
          await page.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
          await page.waitForTimeout(900);
          await page.screenshot({ path: new URL(`${device}-home-${id}.png`, out).pathname });
        }
        continue;
      }
      await page.screenshot({ path: new URL(`${device}-${name}.png`, out).pathname, fullPage: true });
    }
    await page.close();
  }
  console.log(`Saved screenshots to ${out.pathname}`);
} finally { await browser.close(); preview.kill(); }
