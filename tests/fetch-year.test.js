import assert from 'node:assert/strict';
import { test } from 'node:test';
import { answer } from '../dev/fake-api.js';
import { fetchYear } from '../src/data/fetch-year.js';
import { errorText } from '../src/data/load-errors.js';

const reply = (status, body) => async () => new Response(body, { status });
const json = (status, body) => reply(status, JSON.stringify(body));
const load = (fetcher, base = 'https://api.test/') => fetchYear('some-one', 2026, base, fetcher);

test('a year is requested from the API and read', async () => {
  let asked;
  const year = await load(async (url) => {
    asked = url;
    return Response.json({
      user: 'Some-One',
      year: 2026,
      days: [
        { date: '2026-01-01', count: 2 },
        { date: '2026-01-02', count: 0 },
      ],
    });
  });

  assert.equal(asked, 'https://api.test/api/contributions?user=some-one&year=2026');
  assert.equal(year.user, 'Some-One');
  assert.deepEqual(year.days, [
    { date: '2026-01-01', n: 2 },
    { date: '2026-01-02', n: 0 },
  ]);
});

test('every failure has a code', async () => {
  const offline = async () => {
    throw new TypeError('Failed to fetch');
  };

  for (const [fetcher, code] of [
    [json(404, { error: { code: 'user_not_found' } }), 'user_not_found'],
    [
      json(404, { error: { code: 'year_before_account', joinedYear: 2027 } }),
      'year_before_account',
    ],
    [json(429, { error: { code: 'rate_limited' } }), 'rate_limited'],
    [json(400, { error: { code: 'something_new' } }), 'bad_response'],
    [reply(429, '<html>'), 'rate_limited'],
    [reply(503, '<html>'), 'github_unavailable'],
    [reply(200, '<html>'), 'bad_response'],
    [json(200, { days: [] }), 'bad_response'],
    [offline, 'unreachable'],
  ]) {
    await assert.rejects(load(fetcher), { code });
  }
  await assert.rejects(fetchYear('some-one', 2026, undefined), { code: 'not_configured' });
});

test('messages name the user and the year they joined', () => {
  assert.match(errorText('user_not_found', { user: 'some-one' }), /some-one/);
  assert.match(
    errorText('year_before_account', { user: 'a', year: 2010, joinedYear: 2019 }),
    /2019/,
  );
});

test('the fake API follows the same format', async () => {
  const fake = async (url) => {
    const query = new URL(url).searchParams;
    const [status, body] = answer(query.get('user'), query.get('year'));
    return Response.json(body, { status });
  };
  const year = await fetchYear('alexlykasov', 2026, 'https://api.test', fake);

  assert.equal(year.days.length, 365);
  assert.equal(
    year.days.reduce((sum, day) => sum + day.n, 0),
    2862,
  );
  await assert.rejects(fetchYear('missing', 2026, 'https://api.test', fake), {
    code: 'user_not_found',
  });
});
