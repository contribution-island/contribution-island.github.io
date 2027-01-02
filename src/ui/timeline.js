import { byId, reducedMotion } from '../lib/dom.js';
import { state } from '../state.js';
import { hideTooltip } from './picking.js';
import { updateReadout } from './readout.js';
import { setView } from '../view/modes.js';

export const timelineEnd = () => state.days.length + 12;

export const MORPH_DAYS = 90;

export function setPlay(on) {
  state.playing = on;
  byId('play').textContent = on
    ? 'Pause'
    : state.clock >= timelineEnd() - 0.5 || state.inCalendar
      ? 'Play the year'
      : 'Continue';
}

export function setCalendarView(on) {
  state.inCalendar = on;
  byId('morph').setAttribute('aria-pressed', on);
  byId('morph').textContent = 'Calendar';
}

export function goToDay(i, keep) {
  if (!keep) {
    state.selectedDay = null;
  }
  state.day = Math.max(0, Math.min(state.days.length - 1, i));
  state.clock = state.day === state.days.length - 1 ? timelineEnd() : state.day + 0.99;
  state.calendarMorph = null;
  setCalendarView(false);
  setPlay(false);
  state.shadowsDirty = true;
  hideTooltip();
  updateReadout();
}

export function toggleCalendar() {
  hideTooltip();
  setPlay(false);
  if (state.view === 'street') {
    setView('diorama');
  }
  const a = state.calendarMorph
    ? state.calendarMorph.v
    : state.inCalendar
      ? -MORPH_DAYS - 2
      : timelineEnd();
  const to = state.inCalendar ? timelineEnd() : -MORPH_DAYS - 2;

  setCalendarView(!state.inCalendar);
  state.clock = timelineEnd();
  state.day = state.days.length - 1;
  updateReadout();
  byId('play').textContent = 'Play the year';
  state.calendarMorph = {
    v: a,
    to,
    speed: reducedMotion ? 1e9 : (timelineEnd() + MORPH_DAYS) / 3.4,
  };
}
