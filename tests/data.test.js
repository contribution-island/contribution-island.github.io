import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planYear } from '../src/data/plan-year.js';
import { readDays } from '../src/data/read-days.js';
import { sampleYear } from '../src/data/sample-year.js';
import { binOf, binRange } from '../src/data/scale.js';

const total = (days) => days.reduce((sum, day) => sum + day.n, 0);

test('the built-in year has every day and the right total', () => {
  const days = sampleYear('gh');
  assert.equal(days.length, 365);
  assert.equal(total(days), 2862);
});

test('the built-in year unlocks the expected landmarks', () => {
  const days = sampleYear('gh');
  const unlocked = planYear(days);
  assert.equal(days[unlocked.light].date, '2026-02-02');
  assert.equal(days[unlocked.castle].date, '2026-04-21');
  assert.equal(days[unlocked.tower].date, '2026-12-13');
  assert.equal(unlocked.palace, undefined);
  assert.equal(days.at(-1).best, 89);
  assert.equal(days.at(-1).act, 341);
});

test('a count decides what a day builds', () => {
  planYear(sampleYear('gh')); // sets the normal thresholds
  assert.deepEqual([0, 1, 3, 4, 9, 10, 19, 20].map(binOf), [0, 1, 1, 2, 2, 3, 3, 4]);
  assert.equal(binRange(2), '4–9');
});

test('very busy years raise the thresholds', () => {
  planYear(sampleYear('c10000'));
  assert.ok(binOf(20) < 4);
});

test('a leap year has 366 days and an empty year is valid', () => {
  assert.equal(sampleYear('leap').length, 366);
  assert.deepEqual(planYear(sampleYear('zero')), {});
});

test('GitHub GraphQL results are read in date order, with gaps filled', () => {
  const contributionDays = [
    { date: '2026-01-03', contributionCount: 5 },
    { date: '2026-01-01', contributionCount: 2 },
  ];
  const days = readDays({ data: { viewer: { weeks: [{ contributionDays }] } } });
  assert.deepEqual(days, [
    { date: '2026-01-01', n: 2 },
    { date: '2026-01-02', n: 0 },
    { date: '2026-01-03', n: 5 },
  ]);
});

test('GitHub errors are reported', () => {
  assert.throws(() => readDays({ message: 'API rate limit exceeded' }), /rate limit/);
  assert.throws(() => readDays({}), /No days found/);
});
