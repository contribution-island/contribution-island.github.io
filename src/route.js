export const FIRST_YEAR = 2008; // GitHub opened that year

// Slightly wider than today's sign-up rules, because some old names break them
const NAME = /^[a-z\d][a-z\d_-]{0,38}$/i;

// Accepts a name, @name or a link to a profile
export const cleanUser = (text) =>
  text
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .replace(/[/?#].*$/, '');

export const isUser = (user) => NAME.test(user);

export const isYear = (year, now = new Date()) =>
  /^\d{4}$/.test(year) && +year >= FIRST_YEAR && +year <= now.getFullYear();

// In January, last year is the finished one
export const defaultYear = (now = new Date()) => now.getFullYear() - (now.getMonth() < 1 ? 1 : 0);

export const islandPath = (user, year) => `/${encodeURIComponent(user)}/${year}`;

// `error` is a code from data/load-errors.js
export function parseRoute(pathname, now = new Date()) {
  let parts;

  try {
    parts = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    return { page: 'start', error: 'page_not_found' };
  }

  if (!parts.length || (parts.length === 1 && parts[0] === 'index.html')) {
    return { page: 'start' };
  }
  if (parts.length !== 2) {
    return { page: 'start', error: 'page_not_found' };
  }

  const [user, year] = parts;

  if (!isUser(user)) {
    return { page: 'start', error: 'invalid_user', user, year };
  }
  if (!isYear(year, now)) {
    return { page: 'start', error: 'invalid_year', user, year };
  }
  return { page: 'island', user, year: +year };
}
