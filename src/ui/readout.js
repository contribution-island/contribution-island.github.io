import { LANDMARKS } from '../data/plan-year.js';
import { STAGES } from '../data/scale.js';
import { byId } from '../lib/dom.js';
import { contributionsText, longDate, shortDate } from '../lib/format.js';
import { state } from '../state.js';
import { drawCalendar } from './calendar.js';
import { describe } from './describe.js';

export function updateReadout(force) {
  if (state.shownDay === state.day && !force) {
    return;
  }
  const from = state.shownDay;

  state.shownDay = state.day;
  const d = state.days[state.day];
  const o = state.selectedDay !== null ? state.days[state.selectedDay] : d;

  byId('when').textContent = longDate(o.date, state.selectedDay !== null);
  byId('what').textContent = !state.days.at(-1).sum
    ? 'Nothing built yet. The first contribution raises the founder\u2019s stone.'
    : contributionsText(o.n) +
      (o.run > 1 ? ', ' + o.run + '-day streak' : '') +
      '. ' +
      (state.selectedDay !== null
        ? describe({
            day: state.selectedDay,
          })[0] + '.'
        : STAGES[d.stage][1]);
  byId('goto').style.visibility =
    state.selectedDay === null || !state.sites[state.selectedDay] ? 'hidden' : 'visible';
  byId('total').textContent =
    d.sum.toLocaleString('en') + (state.day === state.days.length - 1 ? ' in total' : ' so far');
  byId('day').value = state.day;
  byId('day').setAttribute('aria-valuetext', longDate(d.date) + ', ' + contributionsText(d.n));
  LANDMARKS.forEach((g, goalIndex) => {
    const li = byId('ach').children[goalIndex];
    const u = state.unlocked[g.id];
    const on = u <= state.day;
    const v = g.of ? g.of(d) : 0;

    if (on && !li.classList.contains('on') && state.playing && from >= 0) {
      li.classList.remove('pop');
      void li.offsetWidth;
      li.classList.add('pop');
    }

    li.classList.toggle('on', on);
    li.style.setProperty(
      '--p',
      on ? '100%' : g.need ? Math.min(100, (v / g.need) * 100) + '%' : '0%',
    );
    const txt = li.firstElementChild.children[1];

    txt.textContent =
      g.id === 'tower'
        ? on
          ? `${state.days[u].n} on ${shortDate(state.days[u].date)}`
          : `Best so far: ${d.top}`
        : g.id === 'gold' && on
          ? `${d.best}-day streak`
          : on
            ? shortDate(state.days[u].date)
            : g.need
              ? `${v} of ${g.need}${g.id === 'light' ? '' : ' days'}`
              : 'Waiting';
  });
  byId('got').textContent =
    LANDMARKS.filter((g) => state.unlocked[g.id] <= state.day).length + ' of ' + LANDMARKS.length;
  drawCalendar();
}
