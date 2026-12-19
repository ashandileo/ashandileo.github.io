import { neon } from '@neondatabase/serverless';

/**
 * Story likes, stored in Neon (schema: db/schema.sql).
 * GET  /api/story?key=slug:id&visitor=uuid  -> { likes, liked }
 * POST /api/story { key, visitor, liked }   -> { likes, liked }
 */
const sql = neon(process.env.DATABASE_URL!);
const KEY = /^[a-z0-9-]{1,60}:[a-z0-9-]{1,60}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The GitHub Pages site calls this API cross-origin. */
const CORS = {
  'access-control-allow-origin': 'https://ashandileo.github.io',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, 'content-type': 'application/json', 'cache-control': 'no-store' } });

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const key = url.searchParams.get('key') ?? '';
  const visitor = url.searchParams.get('visitor') ?? '';
  if (!KEY.test(key)) return json({ error: 'bad key' }, 400);
  const [[{ likes }], liked] = await sql.transaction(txn => [
    txn`select count(*)::int as likes from story_likes where story_key = ${key}`,
    UUID.test(visitor) ? txn`select 1 from story_likes where story_key = ${key} and visitor = ${visitor}` : txn`select 1 where false`,
  ]);
  return json({ likes, liked: liked.length > 0 });
}

export async function POST(req: Request) {
  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
  const key = String(input.key ?? '');
  const visitor = String(input.visitor ?? '');
  if (!KEY.test(key)) return json({ error: 'bad key' }, 400);
  if (!UUID.test(visitor)) return json({ error: 'bad visitor' }, 400);
  const [, [{ likes }]] = await sql.transaction(txn => [
    input.liked
      ? txn`insert into story_likes (story_key, visitor) values (${key}, ${visitor}) on conflict do nothing`
      : txn`delete from story_likes where story_key = ${key} and visitor = ${visitor}`,
    txn`select count(*)::int as likes from story_likes where story_key = ${key}`,
  ]);
  return json({ likes, liked: !!input.liked });
}
