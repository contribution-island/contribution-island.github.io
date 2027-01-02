import { GITHUB_YEAR } from './github-year.js';
import { hash } from '../lib/math.js';

export function sampleYear(kind) {
  if (kind === 'gh') {
    return GITHUB_YEAR.months
      .trim()
      .split('\n')
      .flatMap((m, i) =>
        m.split(' ').map((n, j) => ({
          date: `${GITHUB_YEAR.year}-${String(i + 1).padStart(2, '0')}-${String(j + 1).padStart(2, '0')}`,
          n: +n,
        })),
      );
  }

  // Made-up years that stress the layout
  const y = kind === 'leap' ? 2024 : 2026;
  const N = kind === 'leap' ? 366 : kind === 'sofar' ? 135 : 365;
  const total =
    {
      zero: 0,
      c50: 50,
      c500: 500,
      c3000: 3000,
      c10000: 10400,
      peak: 420,
      quarter: 1100,
      same: 365 * 6,
      leap: 1500,
      sofar: 620,
    }[kind] ?? 500;
  const out = [];
  const d = new Date(y, 0, 1);

  for (let i = 0; i < N; i++, d.setDate(d.getDate() + 1)) {
    const we = d.getDay() % 6 === 0;
    const a = hash(i, 7, kind.length + (total % 97));
    const b = hash(i, 3, total % 89);
    let w = a < (we ? 0.65 : kind === 'c50' ? 0.86 : 0.16) ? 0 : 0.25 + b * b * 2.2;

    if (i > 190 && i < 204) {
      w = 0;
    }
    if (kind === 'quarter') {
      w *= i > 180 && i < 273 ? 1 : 0.02;
    }
    out.push({
      date: `${y}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      w,
    });
  }

  const W = out.reduce((a, o) => a + o.w, 0) || 1;
  let carry = 0;

  return out.map((o, i) => {
    if (kind === 'same') {
      return {
        date: o.date,
        n: 6,
      };
    }

    carry += (o.w / W) * total;
    let n = o.w ? Math.floor(carry) : 0;

    carry -= n;
    if (kind === 'peak' && i === 250) {
      n += 300;
    }
    return {
      date: o.date,
      n,
    };
  });
}
