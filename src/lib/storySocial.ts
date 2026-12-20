/** Client for /api/story (story likes, stored in Neon). */
export type StorySocial = { likes: number; liked: boolean };

/** Likes API origin; empty on Vercel (same origin), set to the Vercel URL for the GitHub Pages build. */
const API = import.meta.env.VITE_API_ORIGIN ?? '';
const VISITOR = 'story-visitor';
/** Anonymous per-browser id, so one browser counts as one like. */
export function visitorId() {
  let id = localStorage.getItem(VISITOR);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(VISITOR, id); }
  return id;
}

export async function loadSocial(key: string, signal?: AbortSignal): Promise<StorySocial> {
  const res = await fetch(`${API}/api/story/?key=${encodeURIComponent(key)}&visitor=${visitorId()}`, { signal });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

export async function setLike(key: string, liked: boolean): Promise<StorySocial> {
  const res = await fetch(`${API}/api/story/`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key, visitor: visitorId(), liked }) });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}
