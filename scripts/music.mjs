// Builds content/music.json: the Pool of Tracks the music player shuffles through.
// For each "Artist – Title" in content/music-pool.json it fetches synced lyrics from LRCLIB
// and picks an embeddable YouTube video whose length matches the lyrics, so the timestamps line up.
// A hand-written override in content/lyrics/<id>.lrc wins over LRCLIB.
// Run: node scripts/music.mjs [--refresh]   (needs network; the output is committed; known Tracks are kept unless --refresh)
import fs from 'node:fs';
import { parseLrc } from './lrc.mjs';

const root = new URL('../', import.meta.url);
const pool = JSON.parse(fs.readFileSync(new URL('content/music-pool.json', root), 'utf8'));
const UA = 'Mozilla/5.0 (portfolio music builder)';
const MAX_DRIFT = 4; // seconds a video may differ from the lyrics' length

const sleep = ms => new Promise(r => setTimeout(r, ms));
// YouTube rate-limits bursts with a redirect loop; back off and retry.
async function fetch(url, init) {
  for (let attempt = 0; ; attempt++) {
    try { return await globalThis.fetch(url, init); }
    catch (e) { if (attempt === 4) throw e; await sleep(5000 * 2 ** attempt); }
  }
}

const slug = s => s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function lyricsFor(artist, title) {
  const url = `https://lrclib.net/api/search?artist_name=${encodeURIComponent(artist)}&track_name=${encodeURIComponent(title)}`;
  const hits = await (await fetch(url, { headers: { 'User-Agent': UA } })).json();
  const norm = v => slug(String(v ?? ''));
  const usable = hits.filter(h => h.syncedLyrics && !h.instrumental && h.duration > 60
    && norm(h.trackName) === norm(title) && norm(h.artistName).includes(norm(artist)));
  if (!usable.length) return null;
  // Community uploads disagree; take the duration most entries agree on (rounded to 2s).
  const votes = new Map();
  for (const h of usable) { const k = Math.round(h.duration / 2); votes.set(k, (votes.get(k) ?? 0) + 1); }
  const best = [...votes].sort((a, b) => b[1] - a[1])[0][0];
  return usable.find(h => Math.round(h.duration / 2) === best);
}

const toSeconds = t => t.split(':').reduce((acc, n) => acc * 60 + +n, 0);

async function videosFor(query) {
  const html = await (await fetch(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en`, { headers: { 'User-Agent': UA, 'Accept-Language': 'en', Cookie: 'CONSENT=YES+1; SOCS=CAI' } })).text();
  const json = html.match(/var ytInitialData = (\{.*?\});<\/script>/s)?.[1];
  if (!json) return [];
  const out = [];
  (function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (node.videoRenderer?.videoId && node.videoRenderer.lengthText) {
      const v = node.videoRenderer;
      out.push({ id: v.videoId, title: v.title?.runs?.[0]?.text ?? '', seconds: toSeconds(v.lengthText.simpleText ?? '0') });
      return;
    }
    for (const k in node) walk(node[k]);
  })(JSON.parse(json));
  return out;
}

const embeddable = async id => (await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`)).ok;

async function videoFor(artist, title, duration) {
  for (const suffix of ['official audio', 'lyrics', '']) {
    for (const v of await videosFor(`${artist} ${title} ${suffix}`.trim())) {
      if (Math.abs(v.seconds - duration) <= MAX_DRIFT && await embeddable(v.id)) return v;
    }
  }
  return null;
}

const outFile = new URL('content/music.json', root);
const previous = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')).tracks : [];
const tracks = [];
const failed = [];
for (const entry of pool) {
  const [artist, title] = entry.split(' – ');
  const id = slug(`${artist}-${title}`);
  const done = previous.find(t => t.id === id);
  if (done && !process.argv.includes('--refresh')) { tracks.push(done); continue; }
  let hit, video;
  try { hit = await lyricsFor(artist, title); } catch (e) { failed.push(`${entry}: ${e.message}`); continue; }
  const override = new URL(`content/lyrics/${id}.lrc`, root);
  const lrc = fs.existsSync(override) ? fs.readFileSync(override, 'utf8') : hit?.syncedLyrics;
  if (!hit || !lrc) { failed.push(`${entry}: no synced lyrics`); continue; }
  try { video = await videoFor(artist, title, hit.duration); } catch (e) { failed.push(`${entry}: ${e.message}`); continue; }
  if (!video) { failed.push(`${entry}: no embeddable video near ${hit.duration}s`); continue; }
  tracks.push({ id, title, artist, videoId: video.id, duration: hit.duration, lines: parseLrc(lrc) });
  await sleep(1500);
  console.log(`✓ ${entry} → ${video.id} (${video.title})`);
}

fs.writeFileSync(outFile, JSON.stringify({ tracks }, null, 0).replace(/\{"id"/g, '\n{"id"') + '\n');
console.log(`\n${tracks.length}/${pool.length} tracks written.`);
if (failed.length) console.log('Skipped:\n  ' + failed.join('\n  '));
