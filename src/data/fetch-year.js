import { LoadError } from './load-errors.js';
import { readDays } from './read-days.js';

const BY_STATUS = { 404: 'user_not_found', 429: 'rate_limited' };

// The response format is described in README.md. `base` is the API's origin, '' for this one.
export async function fetchYear(user, year, base, fetcher = fetch) {
  if (base === undefined) {
    throw new LoadError('not_configured');
  }

  const query = new URLSearchParams({ user, year });
  let response;

  try {
    response = await fetcher(`${base.replace(/\/$/, '')}/api/contributions?${query}`, {
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new LoadError('unreachable');
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const code =
      body?.error?.code ??
      BY_STATUS[response.status] ??
      (response.status >= 500 ? 'github_unavailable' : 'bad_response');

    throw new LoadError(code, { user, year, joinedYear: body?.error?.joinedYear });
  }

  try {
    return { user: body.user || user, days: readDays(body.days) };
  } catch {
    throw new LoadError('bad_response');
  }
}
