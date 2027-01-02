import { LANDMARKS } from '../data/plan-year.js';
import { STAGES } from '../data/scale.js';
import { MONTHS, contributionsText, longDate } from '../lib/format.js';
import { state } from '../state.js';

export function describe(r) {
  if (r.day !== undefined) {
    const d = state.days[r.day];
    const g = state.unlocked.tower === r.day;
    const avg = state.days.at(-1).sum / state.days.length || 1;
    const trees = Math.min(3, Math.ceil(d.n / Math.max(1, state.thresholdScale)));
    const k = state.busiestDays.indexOf(r.day) + 1;

    if (!d.n) {
      return [
        'Quiet-day plot',
        `${longDate(d.date, true)}: no contributions.`,
        'Left undeveloped on purpose.',
      ];
    }

    const era = STAGES[d.style ?? d.stage][1].toLowerCase();
    const name =
      d.bin === 1
        ? trees === 1
          ? 'Single tree'
          : `Grove of ${trees} trees`
        : {
            2: 'House',
            3: 'Large building',
            4: 'Tower',
          }[d.bin] + `, ${era} style`;

    return [
      name,
      `${contributionsText(d.n)} on ${longDate(d.date, true)} ${d.date.slice(0, 4)}.`,
      (g
        ? 'Your busiest day, marked by the tallest tower. '
        : k <= 10 && d.n > 1
          ? `Your ${k}${k === 2 ? 'nd' : k === 3 ? 'rd' : k === 1 ? 'st' : 'th'} busiest day. `
          : '') + `${(d.n / avg).toFixed(1)} times your daily average.`,
    ];
  }

  if (r.month !== undefined) {
    return [
      MONTHS[r.month] + ' peak',
      `${contributionsText(r.n)} that month.`,
      'A taller peak means a busier month.',
    ];
  }

  if (r.goal) {
    const g = LANDMARKS.find((g) => g.id === r.goal);
    const u = state.unlocked[g.id];
    const on = u <= state.day;
    const own = r.garden ? ' grounds' : '';

    if (g.id === 'tower' && on) {
      const d = state.days[u];

      return [
        'Tallest tower',
        `${contributionsText(d.n)} on ${longDate(d.date, true)} ${d.date.slice(0, 4)}.`,
        'It marks your most productive day. It moves only if you break the record.',
      ];
    }

    return [
      g.name + own,
      on
        ? `Earned on ${longDate(state.days[u].date)} for ${g.rule}.`
        : `Reserved. Needs ${g.rule}.`,
      g.id === 'gold' && on
        ? `Best streak: ${state.days[state.day].best} days.`
        : g.id === 'palace' && !on
          ? `${state.days[state.day].act} active days so far.`
          : '',
    ];
  }

  return r.text;
}
