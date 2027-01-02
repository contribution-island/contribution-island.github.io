import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanUser, defaultYear, islandPath, parseRoute } from '../src/route.js';

const now = new Date(2027, 0, 1);
const parse = (path) => parseRoute(path, now);

test('the root is the start screen and /name/year is an island', () => {
  assert.deepEqual(parse('/'), { page: 'start' });
  assert.deepEqual(parse('/index.html'), { page: 'start' });
  const island = { page: 'island', user: 'some-one', year: 2026 };
  assert.deepEqual(parse('/some-one/2026'), island);
  assert.deepEqual(parse('/some-one/2026/'), island);
  assert.equal(parse(islandPath('some-one', 2026)).page, 'island');
});

test('bad addresses say what is wrong', () => {
  assert.equal(parse('/some-one').error, 'page_not_found');
  assert.equal(parse('/a/2026/b').error, 'page_not_found');
  assert.equal(parse('/%E0%A4%A/2026').error, 'page_not_found');
  assert.equal(parse('/-bad/2026').error, 'invalid_user');
  assert.equal(parse('/%3Cb%3E/2026').error, 'invalid_user');
  assert.equal(parse(`/${'a'.repeat(40)}/2026`).error, 'invalid_user');
  for (const year of ['2007', '2028', '26', 'abcd', '2026.5']) {
    assert.equal(parse(`/some-one/${year}`).error, 'invalid_year', year);
  }
});

test('names can be pasted with @ or as a profile link', () => {
  for (const text of [' some-one ', '@some-one', 'https://github.com/some-one/repo?a=1']) {
    assert.equal(cleanUser(text), 'some-one');
  }
});

test('January offers last year first', () => {
  assert.equal(defaultYear(now), 2026);
  assert.equal(defaultYear(new Date(2027, 1, 1)), 2027);
});
