import test from 'node:test';
import assert from 'node:assert/strict';
import { activeLine, pool, shuffled } from '../src/lib/music.ts';
import { parseLrc } from '../scripts/lrc.mjs';

const lines = [[0.5, 'one'], [4, 'two'], [9.25, 'three']];

test('activeLine picks the last line that has started', () => {
  assert.equal(activeLine(lines, 0), -1);
  assert.equal(activeLine(lines, 0.5), 0);
  assert.equal(activeLine(lines, 8.9), 1);
  assert.equal(activeLine(lines, 300), 2);
});

test('shuffled keeps every item exactly once', () => {
  const out = shuffled([1, 2, 3, 4, 5]);
  assert.deepEqual([...out].sort(), [1, 2, 3, 4, 5]);
});

test('parseLrc reads timestamps, including repeated ones on a line', () => {
  assert.deepEqual(parseLrc('[00:01.50] hi\n[01:02.00][00:03.00] again\nno stamp'), [[1.5, 'hi'], [3, 'again'], [62, 'again']]);
});

test('every Track in the Pool has a video and sorted synced lyrics', () => {
  assert.ok(pool.length > 0);
  for (const t of pool) {
    assert.match(t.videoId, /^[\w-]{11}$/, t.id);
    assert.ok(t.lines.length > 5, `${t.id} has lyrics`);
    for (let i = 1; i < t.lines.length; i++) assert.ok(t.lines[i][0] >= t.lines[i - 1][0], `${t.id} sorted`);
  }
});
