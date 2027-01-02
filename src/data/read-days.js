import { parseDate } from '../lib/format.js';

export function readDays(raw) {
  const fail = raw?.errors?.[0]?.message || (raw?.message && !raw.data ? raw.message : '');

  if (fail) {
    throw Error(
      'GitHub answered with an error: ' +
        String(fail)
          .slice(0, 160)
          .replace(/[.\s]*$/, '.') +
        (/rate limit/i.test(fail) ? ' Wait an hour and run the command again.' : ''),
    );
  }

  const found = new Map();

  (function walk_(o) {
    if (!o || typeof o !== 'object') {
      return;
    }
    const n = o.contributionCount ?? o.count;

    if (
      typeof o.date === 'string' &&
      /^\d{4}-\d\d-\d\d/.test(o.date) &&
      Number.isFinite(+n) &&
      n !== null
    ) {
      found.set(o.date.slice(0, 10), Math.max(0, Math.floor(+n)));
    }

    for (const v of Object.values(o)) {
      walk_(v);
    }
  })(raw);

  const keys = [...found.keys()].sort();

  if (!keys.length) {
    throw Error(
      'No days found. Paste the whole result, including the part with "contributionDays".',
    );
  }

  const out = [];
  const end = parseDate(keys.at(-1));
  const d = parseDate(keys[0]);

  if ((end - d) / 864e5 > 3660) {
    throw Error('That covers more than ten years. Paste one year at a time.');
  }

  for (; d <= end; d.setDate(d.getDate() + 1)) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    out.push({
      date: k,
      n: found.get(k) || 0,
    });
  }

  return out.slice(-366);
}
