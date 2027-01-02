import * as THREE from 'three';
import { byId } from '../lib/dom.js';
import { state } from '../state.js';
import { drawCalendar } from './calendar.js';
import { describe } from './describe.js';
import { highlightDay } from './selection.js';
import { cellIndex } from '../world/layout.js';

export const raycaster = new THREE.Raycaster();

export function pickAt(px, py) {
  raycaster.setFromCamera(
    {
      x: (px / innerWidth) * 2 - 1,
      y: 1 - (py / innerHeight) * 2,
    },
    state.activeCamera,
  );
  const o = raycaster.ray.origin;
  const d = raycaster.ray.direction;

  for (
    let s = state.view === 'street' ? 0 : Math.max(0, (52 - o.y) / d.y), n = 0;
    n < 700;
    s += 0.3, n++
  ) {
    const x = Math.floor(o.x + d.x * s);
    const y = o.y + d.y * s;
    const z = Math.floor(o.z + d.z * s);

    if (y < -4) {
      break;
    }
    if (Math.abs(x) > 122 || Math.abs(z) > 122) {
      continue;
    }
    const cell = cellIndex(x, z);

    if (
      state.topHeight[cell] > -50 &&
      y <= state.topHeight[cell] &&
      y > state.topHeight[cell] - 60 &&
      state.cellRefs[cell]
    ) {
      const ref = state.cellRefs[cell];

      if (ref.day > state.day) {
        continue;
      }
      return {
        r: ref,
        x,
        z,
        h: state.topHeight[cell],
      };
    }
  }
}

export function hideTooltip() {
  byId('tip').style.visibility = 'hidden';
  if (state.dayMarker && state.sites) {
    highlightDay(state.selectedDay);
  }
}

export function showTooltipAt(px, py) {
  if (state.inCalendar || state.calendarMorph) {
    return hideTooltip();
  }
  const hit = pickAt(px, py);

  if (!hit) {
    return hideTooltip();
  }
  const tip = byId('tip');
  const [a, b, c] = describe(hit.r);
  const s = hit.r.day !== undefined ? state.sites[hit.r.day] : null;

  highlightDay(s ? hit.r.day : state.selectedDay);

  if (s && state.hoveredDay !== hit.r.day) {
    state.hoveredDay = hit.r.day;
    drawCalendar();
  }

  tip.innerHTML = '<b></b><span></span><br><span></span>';
  tip.children[0].textContent = a;
  tip.children[1].textContent = b;
  tip.children[3].textContent = c || '';
  placeTooltip(px, py);
}

export function placeTooltip(px, py) {
  const tip = byId('tip');
  const r = tip.getBoundingClientRect();

  tip.style.transform = `translate(${Math.max(8, Math.min(innerWidth - r.width - 8, px + 16))}px,${Math.max(8, py - r.height - 14)}px)`;
  tip.style.visibility = 'visible';
}
