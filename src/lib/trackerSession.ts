/** Signed session tokens for the job tracker: `<expiry ms>.<hmac>`. Web Crypto only, so it runs on Vercel and in node tests. */

export const SESSION_DAYS = 30;
export const SESSION_COOKIE = 'tracker_session';

const enc = new TextEncoder();

async function hmac(secret: string, message: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
  return Array.from(sig, b => b.toString(16).padStart(2, '0')).join('');
}

/** Constant-time string comparison. */
function same(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/** Compares a password without leaking its length or content through timing. */
export async function passwordMatches(given: string, expected: string, secret: string) {
  return same(await hmac(secret, `pw:${given}`), await hmac(secret, `pw:${expected}`));
}

export async function createSession(secret: string, now = Date.now()) {
  const exp = now + SESSION_DAYS * 864e5;
  return `${exp}.${await hmac(secret, `session:${exp}`)}`;
}

export async function verifySession(token: string | undefined, secret: string, now = Date.now()) {
  const [exp, sig] = (token ?? '').split('.');
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < now) return false;
  return same(sig, await hmac(secret, `session:${exp}`));
}

export function readCookie(header: string | null, name: string) {
  for (const part of (header ?? '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return undefined;
}
