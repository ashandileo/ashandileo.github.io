import music from '../../content/music.json' with { type: 'json' };

/** One line of a Track's lyrics: [start time in seconds, words]. */
export type SyncedLine = [number, string];
export type Track = { id: string; title: string; artist: string; videoId: string; duration: number; lines: SyncedLine[] };

export const pool = music.tracks as Track[];

/** Index of the line being sung at `time`, or -1 before the first line. */
export function activeLine(lines: SyncedLine[], time: number): number {
  let lo = 0, hi = lines.length - 1, found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid][0] <= time) { found = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return found;
}

export function shuffled<T>(items: readonly T[], random = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
