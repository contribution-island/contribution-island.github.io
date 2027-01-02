import { byId } from '../lib/dom.js';
import { MONTHS } from '../lib/format.js';
import { state } from '../state.js';

export function calendarLayout() {
  const w = byId('cal').clientWidth;
  const cols = Math.ceil((state.days.length + state.firstWeekday) / 7);
  const c = Math.min(12, (w - 30) / cols);

  return {
    w,
    cols,
    c,
    x: 30,
    y: 16,
  };
}

export function drawCalendar() {
  const calendar = byId('cal');

  if (!calendar.clientWidth || !state.days) {
    return;
  }
  const layout = calendarLayout();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const hh = layout.y + layout.c * 7 + 2;
  const cs = getComputedStyle(document.body);
  const pal = [0, 1, 2, 3, 4].map((i) => cs.getPropertyValue('--b' + i));
  const ink = cs.getPropertyValue('--ink');
  const soft = cs.getPropertyValue('--soft');

  calendar.style.height = hh + 'px';
  calendar.width = layout.w * dpr;
  calendar.height = hh * dpr;
  const x = calendar.getContext('2d');

  x.scale(dpr, dpr);
  x.font = '13px "DM Sans",sans-serif';
  x.textBaseline = 'alphabetic';

  if (layout.c > 9) {
    ['Mon', 'Wed', 'Fri'].forEach((t, i) => {
      x.fillStyle = soft;
      x.fillText(t, 0, layout.y + layout.c * (1 + i * 2) + layout.c - 1);
    });
  }

  let m = -1;
  const small = layout.c < 9;

  state.days.forEach((d, dayIndex) => {
    const q = dayIndex + state.firstWeekday;
    const X = layout.x + Math.floor(q / 7) * layout.c;
    const Y = layout.y + (q % 7) * layout.c;
    const mo = +d.date.slice(5, 7) - 1;

    if (mo !== m) {
      m = mo;

      if (!small || mo % 2 === 0) {
        x.globalAlpha = 1;
        x.fillStyle = state.selectedMonth === mo + 1 ? ink : soft;
        x.font = (state.selectedMonth === mo + 1 ? '700 ' : '') + '13px "DM Sans",sans-serif';
        x.fillText(MONTHS[mo].slice(0, 3), X + (q % 7 ? layout.c : 0), 11);
      }
    }

    x.globalAlpha =
      (dayIndex <= state.day ? 1 : 0.25) *
      ((state.selectedMonth && state.selectedMonth !== mo + 1) ||
      (state.selectedQuarter && state.selectedQuarter !== d.q + 1)
        ? 0.3
        : 1);
    x.fillStyle = pal[d.bin];
    x.fillRect(X, Y, layout.c - 1.5, layout.c - 1.5);

    if (dayIndex === (state.selectedDay ?? state.day) || dayIndex === state.hoveredDay) {
      x.globalAlpha = 1;
      x.strokeStyle = ink;
      x.lineWidth = 2;
      x.strokeRect(X - 0.5, Y - 0.5, layout.c - 0.5, layout.c - 0.5);
    }
  });
}
