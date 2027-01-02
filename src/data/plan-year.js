import { binOf, stageAt } from './scale.js';
import { parseDate } from '../lib/format.js';
import { state } from '../state.js';

export const LANDMARKS = [
  {
    id: 'founder',
    name: "Founder's stone",
    rule: 'the first contribution of the year',
  },
  {
    id: 'light',
    name: 'Lighthouse',
    need: 100,
    rule: '100 contributions',
    of: (d) => d.sum,
  },
  {
    id: 'gold',
    name: 'Golden obelisk',
    need: 30,
    rule: 'a 30-day streak, and it stands taller the longer your best streak runs',
    of: (d) => d.best,
  },
  {
    id: 'castle',
    name: 'Castle',
    need: 100,
    rule: '100 active days',
    of: (d) => d.act,
  },
  {
    id: 'tower',
    name: 'Tallest tower',
    rule: 'your most productive day',
  },
  {
    id: 'palace',
    name: 'Palace',
    need: 365,
    rule: '365 active days',
    of: (d) => d.act,
  },
];

export function planYear(days) {
  const srt = days
    .map((d) => d.n)
    .filter(Boolean)
    .sort((a, b) => a - b);
  const p9 = srt[Math.floor(srt.length * 0.9)] || 0;

  state.thresholdScale = p9 > 36 ? Math.round(p9 / 22) : p9 && p9 < 4 ? 0.5 : 1;
  let sum = 0;
  let run = 0;
  let best = 0;
  let act = 0;
  let top = 0;
  const at = {};

  days.forEach((d, dayIndex) => {
    sum += d.n;
    run = d.n ? run + 1 : 0;
    best = Math.max(best, run);
    if (d.n) {
      act++;
    }

    if (d.n > top) {
      top = d.n;
      at.tower = dayIndex;
    }

    if (d.n && at.founder === undefined) {
      at.founder = dayIndex;
    }
    Object.assign(d, {
      sum,
      run,
      best,
      act,
      top,
      bin: binOf(d.n),
      stage: stageAt(sum),
      q: Math.floor(parseDate(d.date).getMonth() / 3),
    });

    for (const g of LANDMARKS) {
      if (g.of && at[g.id] === undefined && g.of(d) >= g.need) {
        at[g.id] = dayIndex;
      }
    }
  });
  return at;
}

/* ---------- geography: decided before any data is placed ----------
   u runs down the default view, v runs to its right. The year goes clockwise from the top. */
