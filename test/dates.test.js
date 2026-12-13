import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLongDate, daysBetween, formatDate, howLong } from '../src/dates.js';

test('reads long and short month names, with or without bold marks', () => {
  assert.equal(parseLongDate('December 11, 2026'), '2026-12-11');
  assert.equal(parseLongDate('**Jan 6, 2027**'), '2027-01-06');
});

test('returns null when there is no calendar date', () => {
  assert.equal(parseLongDate('To be announced'), null);
  assert.equal(parseLongDate('No shutdown date announced'), null);
});

test('counts whole days, negative when the date has passed', () => {
  assert.equal(daysBetween('2026-12-13', '2026-12-11'), -2);
  assert.equal(daysBetween('2026-12-13', '2027-01-14'), 32);
});

test('formats a date the way a person writes it', () => {
  assert.equal(formatDate('2026-12-11'), '11 Dec 2026');
});

test('says how long ago or how soon in words', () => {
  assert.equal(howLong(0), 'today');
  assert.equal(howLong(-1), '1 day ago');
  assert.equal(howLong(-2), '2 days ago');
  assert.equal(howLong(32), 'in 32 days');
  assert.equal(howLong(-590), '19 months ago');
  assert.equal(howLong(-1200), '3 years ago');
});
