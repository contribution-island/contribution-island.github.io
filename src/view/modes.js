import { reducedMotion } from '../lib/dom.js';
import { makeStreetDetail } from '../render/street-detail.js';
import { state } from '../state.js';
import { drawCalendar } from '../ui/calendar.js';
import { hideTooltip } from '../ui/picking.js';
import { goToDay, setPlay } from '../ui/timeline.js';
import { HOME_POINT, jumpToGoal, restingView, updateLayout } from './camera.js';
import { standInTown } from './street.js';

export function setLight(l) {
  state.light = l;
  document.body.classList.toggle('night', l === 'night');
  document.body.classList.toggle('dusk', l === 'dusk');
  document
    .querySelectorAll('[data-l]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === l));
  if (state.days) {
    drawCalendar();
  }
}
// Presentation: no interface, and a slow tour between the sights

// Presentation: no interface, and a slow tour between the sights
export function setPresent(on, tour = true) {
  state.present = on;
  document.body.classList.toggle('present', on);
  setView('diorama');
  updateLayout();

  if (on && tour && !reducedMotion) {
    const p = [[...restingView('diorama'), 1, HOME_POINT]];

    for (const k of ['castle', 'gold', 'light', 'tower']) {
      if (state.unlocked[k] !== undefined && state.landmarkPoints[k]) {
        p.push([
          0.785 + (p.length % 2 ? -0.5 : 0.45),
          1.12,
          k === 'light' ? 0.34 : 0.3,
          state.landmarkPoints[k],
        ]);
      }
    }

    p.push([0.785, 1.14, 0.42, [38, -8, 40]]);
    state.tour = {
      p,
      i: 0,
      t: 0,
    };
  }
}

export function setView(v, quick) {
  if (v === 'street' && (state.playing || state.inCalendar || state.calendarMorph)) {
    setPlay(false);
    state.inCalendar = false;
    state.calendarMorph = null;
    goToDay(state.days.length - 1);
  }

  state.view = v;
  state.activeCamera = v === 'street' ? state.streetCamera : state.orthoCamera;
  hideTooltip();
  state.tour = null;
  state.cameraPace = 4;
  document.body.classList.toggle('street', v === 'street');

  if (v === 'street') {
    standInTown(3);
  } else {
    state.cameraGoal = [...restingView(v), 1, HOME_POINT];
    if (quick || reducedMotion) {
      jumpToGoal();
    }
    makeStreetDetail(true);
  }

  document
    .querySelectorAll('[data-v]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
}

/* ---------- readout ---------- */
