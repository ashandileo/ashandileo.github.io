// Static extras that depend on content/site.json, written next to the prerendered pages.
import fs from 'node:fs';
import path from 'node:path';
import { root } from './paths.mjs';

const out = path.join(root, 'dist/client');
const site = JSON.parse(fs.readFileSync(path.join(root, 'content/site.json'), 'utf8'));
const absolute = route => new URL(route.replace(/^\//, ''), site.meta.url).href;
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const routes = fs.readdirSync(out, { recursive: true })
  .filter(file => file.endsWith('index.html'))
  .map(file => '/' + file.replace(/index\.html$/, '').split(path.sep).join('/'))
  .filter(route => !route.startsWith('/404') && !route.startsWith('/tracker'))
  .sort();

const put = (name, value) => fs.writeFileSync(path.join(out, name), value);
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(r => `<url><loc>${esc(absolute(r))}</loc></url>`).join('')}</urlset>`);
put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${absolute('/sitemap.xml')}\n`);
put('site.webmanifest', JSON.stringify({
  name: site.profile.name, short_name: site.profile.name, start_url: '/', display: 'standalone',
  background_color: '#FAF6EF', theme_color: '#FAF6EF',
  icons: [{ src: '/assets/favicon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/assets/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
}));
put('.nojekyll', '');
// 404.html is served at arbitrary URLs, where hydrating it would mismatch the router.
// It is purely static, so ship it without the app bundle.
const notFound = path.join(out, '404.html');
fs.writeFileSync(notFound, fs.readFileSync(notFound, 'utf8')
  .replace(/<script type="module"[^>]*><\/script>/g, '')
  .replace(/<link rel="modulepreload"[^>]*>/g, ''));
fs.rmSync(path.join(out, '404'), { recursive: true, force: true });
put('assets/social-card.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><rect width="1200" height="630" fill="#111"/><circle cx="1050" cy="70" r="280" fill="none" stroke="#444"/><text x="100" y="290" fill="#fff" font-family="sans-serif" font-size="72">${esc(site.profile.name)}</text><text x="104" y="360" fill="#aaa" font-family="sans-serif" font-size="28">${esc(site.copy.en.role)}</text></svg>`);
fs.copyFileSync(path.join(root, 'LICENSE'), path.join(out, 'LICENSE'));
console.log(`postbuild: sitemap with ${routes.length} routes → dist/client`);
