import * as THREE from 'three';
import { byId } from '../lib/dom.js';
import { state } from '../state.js';
import { QUARTERS } from '../world/layout.js';

// Labels sit outside the island on leader lines, avoid each other and the panels, and drop out when there is no room
export function updateLabels() {
  const wide = innerWidth > 820;
  const on =
    !state.present &&
    !state.story &&
    state.view !== 'street' &&
    !state.inCalendar &&
    !state.calendarMorph &&
    !state.playing;
  const far = state.zoom > 0.7;
  const v = new THREE.Vector3();
  const used = [];
  const head = document.querySelector('header').getBoundingClientRect();
  let svg = '';

  used.push([0, 0, head.right + 8, head.bottom + 6]);

  const px = (x, y, z) => {
    v.set(x, y, z).project(state.activeCamera);
    return [((v.x + 1) / 2) * state.viewBox.W, ((1 - v.y) / 2) * state.viewBox.Hh];
  };

  [...byId('labels').children].forEach((e, i) => {
    const quarter = QUARTERS[i];
    const s = i > 3 ? state.sites[state.busiestDays[i - 4]] : null;
    const picked = i < 4 && state.selectedQuarter === i + 1; // stays up close, to turn it off again
    const show =
      on &&
      (far || picked) &&
      (i < 4
        ? state.clock >= quarter.from && (wide || !state.heatmap || picked)
        : state.heatmap &&
          s &&
          state.clock >= state.busiestDays[i - 4] &&
          state.days[state.busiestDays[i - 4]].n > 0);

    if (!show) {
      e.style.visibility = 'hidden';
      return;
    }

    const a = i < 4 ? px(quarter.x, 4, quarter.z) : px(s.x, s.top || s.y, s.z);
    const w = e.offsetWidth;
    const h = e.offsetHeight;
    let x;
    let y;

    if (i < 4) {
      const d = px(quarter.x * 2.35, 2, quarter.z * 2.35);

      x = d[0] - w / 2;
      y = d[1] - h / 2;
    } else {
      x = a[0] - w / 2;
      y = a[1] - h - 34;
    }

    x = Math.max(8, Math.min(state.viewBox.w - w - 8, x));
    const y0 = Math.max(
      state.viewBox.t + 6,
      Math.min(state.viewBox.Hh - state.viewBox.bot - h - 8, y),
    );
    let ok = false;

    for (const o of [0, 1, -1, 2, -2, 3, -3]) {
      y = y0 + o * (h + 5);
      if (y < state.viewBox.t || y + h > state.viewBox.Hh - state.viewBox.bot - 4) {
        continue;
      }

      if (used.every((u) => x > u[2] || x + w < u[0] || y > u[3] || y + h < u[1])) {
        ok = true;
        break;
      }
    }

    if (!ok) {
      e.style.visibility = 'hidden';
      return;
    }

    used.push([x - 4, y - 4, x + w + 4, y + h + 4]);
    e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    e.style.visibility = 'visible';
    const ex = Math.max(x, Math.min(x + w, a[0]));
    const ey = a[1] > y + h ? y + h : a[1] < y ? y : y + h / 2;

    if (wide || i > 3) {
      svg += `<line x1="${ex | 0}" y1="${ey | 0}" x2="${a[0] | 0}" y2="${a[1] | 0}"/><circle cx="${a[0] | 0}" cy="${a[1] | 0}" r="3"/>`;
    }
  });

  if (byId('lines').innerHTML !== svg && updateLabels.last !== svg) {
    byId('lines').innerHTML = svg;
    updateLabels.last = svg;
  }
}

/* ---------- pictures and recap video ---------- */
