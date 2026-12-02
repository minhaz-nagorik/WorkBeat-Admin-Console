// Run: node --test 'src/app/(app)/staff/releases/logic.test.ts'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check, cmp, current, state, type Release } from './logic.ts';

const r = (o: Partial<Release>): Release => ({
  id: o.version ?? 'x', product: 'agent', platform: 'windows', version: '1.0.0', min_supported: '1.0.0',
  sha256: '', signature: null, size_bytes: 1, release_notes: null, released_at: '', ...o,
});

test('versions compare numerically', () => {
  assert.ok(cmp('1.0.10', '1.0.9') > 0);
  assert.equal(cmp('2.0.0', '2.0.0'), 0);
});

test('the newest release of a platform is current; older ones are replaced (A27)', () => {
  const rs = [r({ version: '1.0.4' }), r({ version: '1.0.10' }), r({ version: '1.0.9', platform: 'macos' })];
  assert.equal(state(rs[1], rs), 'Current');
  assert.equal(state(rs[0], rs), 'Replaced');
  assert.equal(state(rs[2], rs), 'Current', 'another platform never replaces it');
});

test('publish form needs only a platform and an x.y.z version', () => {
  assert.deepEqual(check({ platform: 'macos', version: '1.4.0' }), {});
  assert.deepEqual(check({ platform: 'windows', version: ' 1.4.0 ' }), {});
  assert.ok(check({ platform: 'macos', version: '1.4' }).version);
  assert.ok(check({ platform: 'linux', version: '1.4.0' }).platform);
});

test('a publish must be above the current release of its platform (B41)', () => {
  const rs = [r({ version: '1.0.9' }), r({ version: '1.0.10' }), r({ version: '2.0.0', platform: 'macos' })];
  assert.equal(current(rs, 'windows'), '1.0.10');
  assert.equal(current([], 'macos'), null);
  assert.ok(check({ platform: 'windows', version: '1.0.10' }, '1.0.10').version, 'the same version');
  assert.ok(check({ platform: 'windows', version: '1.0.9' }, '1.0.10').version, 'a lower version');
  assert.deepEqual(check({ platform: 'windows', version: '1.0.11' }, '1.0.10'), {});
  assert.deepEqual(check({ platform: 'macos', version: '0.0.1' }, null), {}, 'the first release can be anything');
});
