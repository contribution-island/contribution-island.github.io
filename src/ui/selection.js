import { byId } from '../lib/dom.js';
import { uniforms } from '../render/uniforms.js';
import { state } from '../state.js';
import { drawCalendar } from './calendar.js';
import { hideTooltip } from './picking.js';
import { updateReadout } from './readout.js';
import { goToDay } from './timeline.js';

// Selecting a day, a month or a quarter links the calendar and the island both ways
export function pickDay(i) {
  state.selectedDay = i;
  if (i !== null && i > state.day) {
    goToDay(state.days.length - 1, true);
  }
  hideTooltip();
  updateReadout(true);
}

export function pickPart(q, m) {
  state.selectedQuarter = q;
  state.selectedMonth = m;
  uniforms.uMonth.value = m;
  if (q || m) {
    uniforms.uPick.value = q || Math.floor((m - 1) / 3) + 1;
  }
  document
    .querySelectorAll('.qb')
    .forEach((b) => b.setAttribute('aria-pressed', +b.dataset.q === q));
  [...byId('labels').children]
    .slice(0, 4)
    .forEach((e, i) => e.setAttribute('aria-pressed', i + 1 === q));
  drawCalendar();
}

export function highlightDay(i) {
  const s = i === null ? null : state.sites[i];

  state.dayMarker.visible = state.dayPin.visible =
    !!s && !state.inCalendar && !state.calendarMorph && state.view !== 'street' && i <= state.day;
  if (!s) {
    return;
  }
  const h = Math.max(1, (s.top || s.y) - s.y) + 0.4;

  state.dayMarker.scale.set(s.w / 4.1, h, s.w / 4.1);
  state.dayMarker.position.set(s.x, s.y + h / 2, s.z);
  state.dayPin.userData = [s.x, s.y + h, s.z];
}
