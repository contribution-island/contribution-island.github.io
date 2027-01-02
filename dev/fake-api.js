import { sampleYear } from '../src/data/sample-year.js';
import { hash } from '../src/lib/math.js';
import { isUser, isYear } from '../src/route.js';

// Stands in for the contributions API while developing. Any name gets a made-up year, except:
const FAILURES = {
  missing: [404, { code: 'user_not_found' }],
  newcomer: [404, { code: 'year_before_account', joinedYear: new Date().getFullYear() }],
  limited: [429, { code: 'rate_limited' }],
  down: [502, { code: 'github_unavailable' }],
  broken: [200, null],
};
// `empty` has no contributions, `days-31` has only the first 31 days, `slow` takes three seconds,
// and alexlykasov/2026 is real.

const iso = (date) => date.toISOString().slice(0, 10);

function makeDays(user, year) {
  if (user === 'alexlykasov' && year === 2026) {
    return sampleYear('gh').map((d) => ({ date: d.date, count: d.n }));
  }

  const seed = [...user].reduce((a, c) => a * 31 + c.charCodeAt(0), year) | 0;
  const busy = user === 'empty' ? 0 : 3 + hash(seed, 1) * 18;
  const limit = +(user.match(/^days-(\d+)$/)?.[1] ?? 366);
  const today = iso(new Date());
  const days = [];

  for (let i = 0; i < limit; i++) {
    const date = iso(new Date(Date.UTC(year, 0, 1 + i)));

    if (!date.startsWith(`${year}`) || date > today) {
      break;
    }
    const r = hash(seed, i, 2);

    days.push({ date, count: r < 0.25 ? 0 : Math.round(r * r * busy) });
  }
  return days;
}

export function answer(user, year) {
  if (!isUser(user)) {
    return [400, { error: { code: 'invalid_user', message: 'Invalid username' } }];
  }
  if (!isYear(year)) {
    return [400, { error: { code: 'invalid_year', message: 'Invalid year' } }];
  }
  if (Object.hasOwn(FAILURES, user)) {
    const [status, error] = FAILURES[user];

    return [status, error ? { error: { message: error.code, ...error } } : {}];
  }
  return [200, { user, year: +year, days: makeDays(user, +year) }];
}

export const fakeApi = () => ({
  name: 'fake-api',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/api/contributions', async (request, response) => {
      const query = new URL(request.url, 'http://localhost').searchParams;
      const user = query.get('user') ?? '';
      const [status, body] = answer(user, query.get('year') ?? '');

      await new Promise((r) => setTimeout(r, user === 'slow' ? 3000 : 300));
      response.writeHead(status, { 'content-type': 'application/json' });
      response.end(JSON.stringify(body));
    });
  },
});
