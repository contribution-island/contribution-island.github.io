import { planYear } from '../data/plan-year.js';
import { BINS, binRange } from '../data/scale.js';
import { byId } from '../lib/dom.js';
import { contributionsText, parseDate, shortDate } from '../lib/format.js';
import { uniforms } from '../render/uniforms.js';
import { state } from '../state.js';
import { pickPart } from './selection.js';
import { goToDay } from './timeline.js';
import { geography } from '../world/geography.js';
import { growIsland } from '../world/grow-island.js';
import { QUARTERS, terrain } from '../world/layout.js';

export function loadYear(list, name) {
  state.days = list;
  state.unlocked = planYear(state.days);
  state.firstWeekday = parseDate(state.days[0].date).getDay();
  byId('day').max = state.days.length - 1;
  state.selectedDay = null;
  state.hoveredDay = null;
  // Quiet years get a smaller island, so a small settlement still feels like home
  const need = state.days.reduce((a, d) => a + (d.bin > 1 ? 25 : 9), 0);
  const k = need < 3900 ? 0.72 : need < 5300 ? 0.86 : 1;

  if (terrain.k !== k) {
    geography(k);
    uniforms.uSize.value = k;
  }

  state.selectedQuarter = state.selectedMonth = 0;
  uniforms.uMonth.value = 0;
  byId('kinds').innerHTML = BINS.map(
    (bin_, binIndex) =>
      `<span style="--k:var(--b${binIndex})">${binRange(binIndex)}: ${bin_[2]}</span>`,
  ).join('');
  growIsland();
  const L = state.days.at(-1);
  const y0 = state.days[0].date.slice(0, 4);
  const y1 = L.date.slice(0, 4);
  const N = state.days.length;
  const avg = L.sum / N;

  byId('sub').textContent = (y0 === y1 ? y0 : y0 + ' to ' + y1) + ', ' + name;
  const qs = [0, 0, 0, 0];
  const q0 = [1e9, 1e9, 1e9, 1e9];

  state.days.forEach((d, dayIndex) => {
    qs[d.q] += d.n;
    q0[d.q] = Math.min(q0[d.q], dayIndex);
  });
  QUARTERS.forEach((quarter, quarterIndex) => {
    quarter.from = q0[quarterIndex] + 5;
    quarter.sum = qs[quarterIndex];
    const e = byId('labels').children[quarterIndex];

    e.setAttribute('aria-pressed', false);
    e.children[0].textContent = quarter.name;
    e.children[1].textContent = contributionsText(qs[quarterIndex]);
  });
  state.busiestDays = state.days
    .map((d, dayIndex) => dayIndex)
    .sort((a, b) => state.days[b].n - state.days[a].n || a - b);
  [0, 1, 2].forEach((k) => {
    const i = state.busiestDays[k];
    const e = byId('labels').children[4 + k];

    if (i === undefined) {
      return;
    }
    e.children[0].textContent = shortDate(state.days[i].date);
    e.children[1].textContent = contributionsText(state.days[i].n);
  });
  const on = [0, 1, 2, 3].filter((i) => q0[i] < 1e9);
  const hi = on.reduce((a, b) => (qs[b] > qs[a] ? b : a));
  const lo = on.reduce((a, b) => (qs[b] < qs[a] ? b : a));
  const pk = state.days[state.unlocked.tower];

  byId('stats').innerHTML =
    `<div class="big">${L.sum.toLocaleString('en')}</div><p>contributions</p><dl><dt>Active days</dt><dd>${L.act} (${((L.act / N) * 100).toFixed(1)}%)</dd><dt>Quiet days</dt><dd>${N - L.act}</dd><dt>Daily average</dt><dd>${avg.toFixed(2)}</dd><dt>Longest streak</dt><dd>${L.best} ${L.best === 1 ? 'day' : 'days'}</dd>${pk ? `<dt>Peak day</dt><dd>${pk.n} on ${shortDate(pk.date)}</dd>` : ''}</dl>` +
    on
      .map(
        (i) =>
          `<button class="qb" data-q="${i + 1}" aria-pressed="false" aria-label="Highlight quarter ${i + 1}, ${contributionsText(qs[i])}"><span>Q${i + 1}</span><i style="--p:${qs[hi] ? (qs[i] / qs[hi]) * 100 : 0}%"></i><b>${qs[i].toLocaleString('en')}</b></button>`,
      )
      .join('') +
    (on.length > 1 && qs[lo] && hi !== lo
      ? `<p style="margin:8px 0 0">Q${hi + 1} had ${(qs[hi] / qs[lo]).toFixed(2)} times as many as Q${lo + 1}.</p>`
      : '');
  document
    .querySelectorAll('.qb')
    .forEach(
      (b) =>
        (b.onclick = () => pickPart(state.selectedQuarter === +b.dataset.q ? 0 : +b.dataset.q, 0)),
    );
  state.shownDay = -2;
  goToDay(state.days.length - 1);
}
