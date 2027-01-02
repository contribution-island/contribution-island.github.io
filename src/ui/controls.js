import { LANDMARKS } from '../data/plan-year.js';
import { exportPicture } from '../export/picture.js';
import { recordStory } from '../export/record-story.js';
import { endStory, startStory } from '../export/story.js';
import { byId } from '../lib/dom.js';
import { uniforms } from '../render/uniforms.js';
import { state } from '../state.js';
import { calendarLayout, drawCalendar } from './calendar.js';
import { describe } from './describe.js';
import { hideTooltip, pickAt, placeTooltip, showTooltipAt } from './picking.js';
import { highlightDay, pickDay, pickPart } from './selection.js';
import { goToDay, setCalendarView, setPlay, timelineEnd, toggleCalendar } from './timeline.js';
import { HOME_POINT, flyTo, updateLayout } from '../view/camera.js';
import { setLight, setPresent, setView } from '../view/modes.js';
import { eye, keys, standInTown, walk } from '../view/street.js';
import { QUARTERS } from '../world/layout.js';

export const pointers = new Map();

export function wireControls() {
  const canvas = byId('c');
  const zo = (k) => {
    if (state.cameraGoal) {
      state.cameraGoal = null;
    }

    state.zoom = Math.max(0.12, Math.min(1.5, state.zoom * k));
    if (state.zoom > 0.98) {
      state.cameraGoal = [state.theta, state.phi, state.zoom, HOME_POINT];
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);
    state.dragDistance = 0;
    state.pinchDistance = 0;
    hideTooltip();
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);

    if (!p) {
      if (e.pointerType === 'mouse' && !state.playing && !state.story) {
        showTooltipAt(e.clientX, e.clientY);
      }

      return;
    }

    const dx = e.clientX - p[0];
    const dy = e.clientY - p[1];

    state.dragDistance += Math.abs(dx) + Math.abs(dy);
    pointers.set(e.pointerId, [e.clientX, e.clientY]);

    if (pointers.size === 1) {
      if (state.dragDistance < 6) {
        return;
      }

      if (state.view === 'street') {
        eye.yaw += dx * 0.005;
        eye.pitch = Math.max(-1.2, Math.min(1.3, eye.pitch + dy * 0.004));
      } else {
        state.cameraGoal = null;
        state.tour = null;
        state.theta -= dx * 0.006;
        state.phi = Math.max(0.02, Math.min(1.5, state.phi - dy * 0.005));
      }
    } else {
      const [a, b] = [...pointers.values()];
      const g = Math.hypot(a[0] - b[0], a[1] - b[1]);

      if (state.pinchDistance) {
        if (state.view === 'street') {
          walk((g - state.pinchDistance) * 0.05, 0);
        } else {
          zo(state.pinchDistance / g);
        }
      }

      state.pinchDistance = g;
    }
  });

  const up = (e) => {
    if (
      pointers.has(e.pointerId) &&
      pointers.size === 1 &&
      state.dragDistance < 8 &&
      e.type === 'pointerup' &&
      !state.playing &&
      !state.story &&
      !state.inCalendar
    ) {
      const hit = pickAt(e.clientX, e.clientY);

      if (state.present) {
        showTooltipAt(e.clientX, e.clientY);
      } else {
        pickDay(hit?.r.day ?? null);
        showTooltipAt(e.clientX, e.clientY);
      }
    }

    pointers.delete(e.pointerId);
    state.pinchDistance = 0;
  };

  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') {
      hideTooltip();
    }
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      hideTooltip();

      if (state.view === 'street') {
        walk(Math.max(-1.5, Math.min(1.5, -e.deltaY * 0.015)), 0);
      } else {
        zo(Math.exp(e.deltaY * 0.001));
      }
    },
    {
      passive: false,
    },
  );
  addEventListener('keydown', (e) => {
    if (
      state.view !== 'street' ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
      e.ctrlKey ||
      e.metaKey
    ) {
      return;
    }

    const k = e.key.toLowerCase();

    if (/^[wasd]$|^arrow/.test(k)) {
      keys.add(k);
      hideTooltip();
      e.preventDefault();
    }
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  byId('play').onclick = () => {
    if (state.playing) {
      setPlay(false);
      return;
    }

    state.selectedDay = null;
    if (state.view === 'street') {
      setView('diorama');
    }

    if (state.clock >= timelineEnd() - 0.5 || state.inCalendar || state.calendarMorph) {
      state.clock = -13;
      state.day = 0;
      state.shownDay = -2;
      state.calendarMorph = null;
      setCalendarView(false);
    }

    hideTooltip();
    setPlay(true);
  };

  canvas.addEventListener('dblclick', (e) => {
    if (state.view === 'street' || state.inCalendar) {
      return;
    }
    const hit = pickAt(e.clientX, e.clientY);

    if (hit) {
      flyTo([hit.x + 0.5, hit.h, hit.z + 0.5], Math.min(state.zoom, 0.35));
    }
  });
  LANDMARKS.forEach(
    (g, goalIndex) =>
      (byId('ach').children[goalIndex].firstElementChild.onclick = () => {
        if (state.landmarkPoints[g.id]) {
          flyTo(state.landmarkPoints[g.id], g.id === 'light' ? 0.34 : 0.28);
        }

        if (innerWidth <= 820) {
          byId('dLand').open = false;
        }
      }),
  );
  [...byId('labels').children].forEach((e, i) => {
    const hi = (v) => {
      if (i < 4) {
        state.hoveredQuarter = v ? i + 1 : 0;
        if (v) {
          uniforms.uPick.value = i + 1;
        }
      }
    };

    e.onpointerenter = () => hi(1);
    e.onpointerleave = () => hi(0);
    e.onfocus = () => hi(1);
    e.onblur = () => hi(0);

    e.onclick = () => {
      hi(0);
      if (i < 4 && state.selectedQuarter === i + 1) {
        pickPart(0, 0);
        setView(state.view); // back to the whole island
        return;
      }
      if (i < 4) {
        pickPart(i + 1, 0);
      }
      const s = i < 4 ? QUARTERS[i] : state.sites[state.busiestDays[i - 4]];

      flyTo([s.x, i < 4 ? 6 : s.y + 4, s.z], i < 4 ? 0.42 : 0.24);
    };
  });
  document.querySelectorAll('[data-l]').forEach((b) => (b.onclick = () => setLight(b.dataset.l)));

  byId('heat').onclick = () => {
    state.heatmap = !state.heatmap;
    byId('heat').setAttribute('aria-pressed', state.heatmap);
  };

  byId('present').onclick = () => setPresent(true);
  byId('shot').onclick = exportPicture;
  byId('rec').onclick = recordStory;
  byId('story').onclick = () => startStory(false);

  byId('export').onclick = () => {
    const d = byId('dShare');

    d.open = !d.open;
    if (d.open) {
      byId('shot').focus();
    }
  };

  byId('speed').onchange = (e) => (state.playbackSpeed = +e.target.value);

  const seek = () => {
    const site = state.sites[state.selectedDay];

    if (site) {
      flyTo([site.x, site.y + 3, site.z], 0.24);
    }
  };

  byId('goto').onclick = seek;

  const leave = () => {
    if (state.story) {
      endStory(false);
    } else {
      setPresent(false);
    }
  };

  byId('exit').onclick = leave;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.present) {
      leave();
    }
  });
  if (innerWidth <= 820) {
    byId('dYear').open = false;
  }
  byId('morph').onclick = toggleCalendar;
  byId('next').onclick = () => standInTown(eye.q + 1);
  document.querySelectorAll('[data-v]').forEach(
    (b) =>
      (b.onclick = () => {
        if (state.inCalendar && b.dataset.v !== 'street') {
          toggleCalendar(); // camera views show the island; street view leaves the calendar itself
        }
        setView(b.dataset.v);
      }),
  );
  byId('day').oninput = (e) => goToDay(+e.target.value);

  const cal = byId('cal');
  const at = (e) => {
    const r = cal.getBoundingClientRect();
    const layout = calendarLayout();
    const x = e.clientX - r.left - layout.x;
    const y = e.clientY - r.top;

    if (y < layout.y) {
      const i = Math.max(
        0,
        Math.min(state.days.length - 1, Math.floor(x / layout.c) * 7 + 6 - state.firstWeekday),
      );

      return {
        month: +state.days[i].date.slice(5, 7),
      };
    }

    const i =
      Math.floor(x / layout.c) * 7 + Math.floor((y - layout.y) / layout.c) - state.firstWeekday;

    return x >= 0 && y - layout.y < layout.c * 7 && i >= 0 && i < state.days.length
      ? {
          i,
        }
      : {};
  };

  cal.onpointermove = (e) => {
    if (state.playing || state.story || e.pointerType !== 'mouse') {
      return;
    }
    const { i = null } = at(e);

    if (i === state.hoveredDay) {
      return;
    }
    state.hoveredDay = i;
    drawCalendar();
    if (i === null) {
      return hideTooltip();
    }
    highlightDay(i);
    const [a, b] = describe({
      day: i,
    });
    const tooltip = byId('tip');

    tooltip.innerHTML = '<b></b><span></span>';
    tooltip.children[0].textContent = a;
    tooltip.children[1].textContent = b;
    placeTooltip(e.clientX, e.clientY);
  };

  cal.onpointerleave = () => {
    state.hoveredDay = null;
    drawCalendar();
    hideTooltip();
  };

  cal.onclick = (e) => {
    const { i, month } = at(e);

    if (month) {
      pickPart(0, state.selectedMonth === month ? 0 : month);
    } else if (i !== undefined) {
      setPlay(false);
      pickDay(state.selectedDay === i ? null : i);
    }
  };

  cal.ondblclick = (e) => {
    const { i } = at(e);

    if (i !== undefined) {
      pickDay(i);
      seek();
    }
  };

  addEventListener('resize', updateLayout);
  const ro = new ResizeObserver(updateLayout);

  ro.observe(byId('dock'));
  ro.observe(byId('side'));
}
