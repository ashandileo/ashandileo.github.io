/** Parses LRC text into [seconds, words] pairs sorted by time. */
export function parseLrc(text) {
  const lines = [];
  for (const raw of text.split('\n')) {
    const stamps = [...raw.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    if (!stamps.length) continue;
    const words = raw.replace(/\[[^\]]*\]/g, '').trim();
    for (const m of stamps) lines.push([Math.round((+m[1] * 60 + +m[2]) * 100) / 100, words]);
  }
  return lines.sort((a, b) => a[0] - b[0]);
}
