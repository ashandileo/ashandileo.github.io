import { neon } from '@neondatabase/serverless';
import { parseApplication, isDate, isStatus, type Application, type StatusChange } from '../src/lib/tracker.js';
import { createSession, verifySession, passwordMatches, readCookie, SESSION_COOKIE, SESSION_DAYS } from '../src/lib/trackerSession.js';

/**
 * Private job tracker API (schema: db/schema.sql). Same-origin only, no CORS.
 * Env: DATABASE_URL, TRACKER_PASSWORD (16+ chars), TRACKER_SESSION_SECRET.
 *
 * GET  /api/tracker                 -> { applications }   (incl. trashed; the page splits them)
 * GET  /api/tracker?id=1            -> { changes }
 * POST /api/tracker { action, ... } -> login | logout | create | update | status | unstatus | trash | restore | purge | emptyTrash
 */
const sql = neon(process.env.DATABASE_URL!);
const PASSWORD = process.env.TRACKER_PASSWORD ?? '';
const SECRET = process.env.TRACKER_SESSION_SECRET ?? '';
const MAX_FAILS = 5;
const WINDOW = '15 minutes';

const json = (data: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra } });

const cookie = (value: string, maxAge: number) =>
  `${SESSION_COOKIE}=${value}; Path=/api/tracker; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

const configured = () => PASSWORD.length >= 16 && SECRET.length >= 32;
const authed = (req: Request) => verifySession(readCookie(req.headers.get('cookie'), SESSION_COOKIE), SECRET);
const ipOf = (req: Request) => (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';

const row = (r: Record<string, any>): Application => ({
  id: r.id, company: r.company, role: r.role, appliedOn: r.applied_on,
  employmentType: r.employment_type, workArrangement: r.work_arrangement,
  location: r.location, source: r.source, url: r.url,
  salaryMin: r.salary_min, salaryMax: r.salary_max, currency: r.currency, notes: r.notes,
  status: r.status, statusOn: r.status_on, deletedAt: r.deleted_at,
});

export async function GET(req: Request) {
  if (!configured()) return json({ error: 'not configured' }, 503);
  if (!(await authed(req))) return json({ error: 'unauthorized' }, 401);
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (id) {
    const rows = await sql`select id, status, to_char(changed_on, 'YYYY-MM-DD') as "changedOn", note
      from status_changes where application_id = ${id} order by changed_on desc, id desc`;
    return json({ changes: rows as StatusChange[] });
  }
  const rows = await sql`
    select a.*, to_char(a.applied_on, 'YYYY-MM-DD') as applied_on, s.status, to_char(s.changed_on, 'YYYY-MM-DD') as status_on
    from applications a
    left join lateral (select status, changed_on from status_changes where application_id = a.id order by changed_on desc, id desc limit 1) s on true
    order by a.applied_on desc, a.id desc`;
  return json({ applications: rows.map(row) });
}

export async function POST(req: Request) {
  if (!configured()) return json({ error: 'not configured' }, 503);
  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return json({ error: 'bad json' }, 400); }

  if (input.action === 'login') {
    const ip = ipOf(req);
    const [{ fails }] = await sql`select count(*)::int as fails from login_attempts where ip = ${ip} and at > now() - ${WINDOW}::interval`;
    if (fails >= MAX_FAILS) return json({ error: 'Too many attempts. Try again in 15 minutes.' }, 429);
    if (!(await passwordMatches(String(input.password ?? ''), PASSWORD, SECRET))) {
      await sql`insert into login_attempts (ip) values (${ip})`;
      await sql`delete from login_attempts where at < now() - interval '1 day'`;
      return json({ error: 'Wrong password' }, 401);
    }
    return json({ ok: true }, 200, { 'set-cookie': cookie(await createSession(SECRET), SESSION_DAYS * 86400) });
  }
  if (input.action === 'logout') return json({ ok: true }, 200, { 'set-cookie': cookie('', 0) });

  if (!(await authed(req))) return json({ error: 'unauthorized' }, 401);
  const id = Number(input.id);

  switch (input.action) {
    case 'create': {
      const p = parseApplication(input.application);
      if (!p.ok) return json({ error: p.error }, 400);
      const status = isStatus(input.status) ? input.status : 'applied';
      const a = p.value;
      const [{ id: newId }] = await sql`
        insert into applications (company, role, applied_on, employment_type, work_arrangement, location, source, url, salary_min, salary_max, currency, notes)
        values (${a.company}, ${a.role}, ${a.appliedOn}, ${a.employmentType}, ${a.workArrangement}, ${a.location}, ${a.source}, ${a.url}, ${a.salaryMin}, ${a.salaryMax}, ${a.currency}, ${a.notes})
        returning id`;
      await sql`insert into status_changes (application_id, status, changed_on) values (${newId}, ${status}, ${a.appliedOn})`;
      return json({ id: newId });
    }
    case 'update': {
      const p = parseApplication(input.application);
      if (!p.ok) return json({ error: p.error }, 400);
      const a = p.value;
      await sql`update applications set company = ${a.company}, role = ${a.role}, applied_on = ${a.appliedOn},
        employment_type = ${a.employmentType}, work_arrangement = ${a.workArrangement}, location = ${a.location},
        source = ${a.source}, url = ${a.url}, salary_min = ${a.salaryMin}, salary_max = ${a.salaryMax},
        currency = ${a.currency}, notes = ${a.notes} where id = ${id}`;
      return json({ ok: true });
    }
    case 'status': {
      if (!isStatus(input.status) || !isDate(input.changedOn)) return json({ error: 'Status or date is invalid' }, 400);
      const note = typeof input.note === 'string' ? input.note.trim().slice(0, 500) : '';
      await sql`insert into status_changes (application_id, status, changed_on, note) values (${id}, ${input.status}, ${input.changedOn}, ${note})`;
      return json({ ok: true });
    }
    case 'unstatus': {
      // Removes one mistaken Status change, but never the last one an Application has.
      await sql`delete from status_changes where id = ${Number(input.changeId)}
        and (select count(*) from status_changes c where c.application_id = status_changes.application_id) > 1`;
      return json({ ok: true });
    }
    case 'trash':
      await sql`update applications set deleted_at = now() where id = ${id}`;
      return json({ ok: true });
    case 'restore':
      await sql`update applications set deleted_at = null where id = ${id}`;
      return json({ ok: true });
    case 'purge':
      // Permanent; only for Applications already in Trash. Status changes go with it (on delete cascade).
      await sql`delete from applications where id = ${id} and deleted_at is not null`;
      return json({ ok: true });
    case 'emptyTrash':
      await sql`delete from applications where deleted_at is not null`;
      return json({ ok: true });
    default:
      return json({ error: 'unknown action' }, 400);
  }
}
