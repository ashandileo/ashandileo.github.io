import test from 'node:test';
import assert from 'node:assert/strict';
import { parseApplication, filterApplications, findDuplicates, countByStatus, emptyFilters } from '../src/lib/tracker.ts';
import { createSession, verifySession, passwordMatches, readCookie } from '../src/lib/trackerSession.ts';

const base = { company: 'Acme', role: 'Frontend Engineer', appliedOn: '2026-12-01', employmentType: 'full-time', workArrangement: 'remote' };
const app = (over) => ({ ...base, id: 1, location: '', source: '', url: '', salaryMin: null, salaryMax: null, currency: '', notes: '', status: 'applied', statusOn: base.appliedOn, deletedAt: null, ...over });

test('parseApplication accepts a minimal application and trims text', () => {
  const r = parseApplication({ ...base, company: '  Acme  ', currency: 'idr' });
  assert.equal(r.ok, true);
  assert.equal(r.value.company, 'Acme');
  assert.equal(r.value.currency, 'IDR');
});

test('parseApplication rejects bad input', () => {
  assert.equal(parseApplication({ ...base, company: '' }).ok, false);
  assert.equal(parseApplication({ ...base, appliedOn: '2026-13-45' }).ok, false);
  assert.equal(parseApplication({ ...base, workArrangement: 'office' }).ok, false);
  assert.equal(parseApplication({ ...base, url: 'javascript:alert(1)' }).ok, false);
  assert.equal(parseApplication({ ...base, salaryMin: 10, salaryMax: 5 }).ok, false);
});

test('filterApplications filters by date range, status, type and search, newest first, without trash', () => {
  const apps = [
    app({ id: 1, appliedOn: '2026-11-01' }),
    app({ id: 2, appliedOn: '2026-12-05', status: 'interview' }),
    app({ id: 3, appliedOn: '2026-12-10', company: 'Globex', workArrangement: 'hybrid' }),
    app({ id: 4, appliedOn: '2026-12-11', deletedAt: '2026-12-12' }),
  ];
  assert.deepEqual(filterApplications(apps, emptyFilters).map(a => a.id), [3, 2, 1]);
  assert.deepEqual(filterApplications(apps, { ...emptyFilters, from: '2026-12-01', to: '2026-12-06' }).map(a => a.id), [2]);
  assert.deepEqual(filterApplications(apps, { ...emptyFilters, statuses: ['interview'] }).map(a => a.id), [2]);
  assert.deepEqual(filterApplications(apps, { ...emptyFilters, workArrangements: ['hybrid'] }).map(a => a.id), [3]);
  assert.deepEqual(filterApplications(apps, { ...emptyFilters, search: 'glob' }).map(a => a.id), [3]);
});

test('findDuplicates ignores case, spacing, trash and the edited application', () => {
  const apps = [app({ id: 1 }), app({ id: 2, deletedAt: '2026-12-02' })];
  assert.equal(findDuplicates(apps, ' acme ', 'frontend  engineer').length, 1);
  assert.equal(findDuplicates(apps, 'Acme', 'Frontend Engineer', 1).length, 0);
});

test('countByStatus skips trashed applications', () => {
  const c = countByStatus([app({ id: 1 }), app({ id: 2, status: 'offer' }), app({ id: 3, deletedAt: 'x' })]);
  assert.equal(c.applied, 1);
  assert.equal(c.offer, 1);
});

test('sessions verify, expire and reject tampering', async () => {
  const token = await createSession('s3cret', 0);
  assert.equal(await verifySession(token, 's3cret', 1), true);
  assert.equal(await verifySession(token, 'other', 1), false);
  assert.equal(await verifySession(token, 's3cret', 31 * 864e5), false);
  assert.equal(await verifySession(token.replace(/^\d+/, '9999999999999'), 's3cret', 1), false);
  assert.equal(await verifySession(undefined, 's3cret'), false);
});

test('passwordMatches and readCookie', async () => {
  assert.equal(await passwordMatches('a'.repeat(16), 'a'.repeat(16), 'k'), true);
  assert.equal(await passwordMatches('a', 'a'.repeat(16), 'k'), false);
  assert.equal(readCookie('x=1; tracker_session=12.ab', 'tracker_session'), '12.ab');
});
