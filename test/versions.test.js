import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchCycle, pinnedVersion } from '../src/versions.js';

const cycles = (...names) => names.map((cycle) => ({ cycle }));
const python = cycles('3.15', '3.10', '3.9', '3.1');
const redis = cycles('8.4', '7.4', '6.2', '6.0');
const debian = [{ cycle: '12', codename: 'Bookworm' }, { cycle: '11', codename: 'Bullseye' }];

test('a full version belongs to its release line', () => {
  assert.equal(matchCycle(cycles('20', '18'), 'v18.17.0').cycle, '18');
});

test('3.10 is not confused with 3.1', () => {
  assert.equal(matchCycle(python, '3.10.4').cycle, '3.10');
});

test('a loose tag such as redis:6 means the newest 6.x', () => {
  assert.equal(matchCycle(redis, '6').cycle, '6.2');
});

test('matches a release by its code name', () => {
  assert.equal(matchCycle(debian, 'bullseye').cycle, '11');
});

test('an unknown version matches nothing', () => {
  assert.equal(matchCycle(python, '2.7'), null);
  assert.equal(matchCycle(python, 'latest'), null);
});

test('reads the pinned version out of a package range', () => {
  assert.equal(pinnedVersion('^13.4.1'), '13.4.1');
  assert.equal(pinnedVersion('~> 5.2'), '5.2');
  assert.equal(pinnedVersion('18.x'), '18');
  assert.equal(pinnedVersion('==3.2.1'), '3.2.1');
});

test('an open-ended range is a minimum, not a pin', () => {
  for (const range of ['>=18', '>=3.8,<4', '^16 || ^18', '*', 'latest', 'workspace:*', '']) {
    assert.equal(pinnedVersion(range), null, range);
  }
});
