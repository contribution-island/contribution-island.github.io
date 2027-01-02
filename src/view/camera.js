import { byId, reducedMotion } from '../lib/dom.js';
import { lerp, smoothstep } from '../lib/math.js';
import { shadowArea } from '../render/lighting.js';
import { makeStreetDetail } from '../render/street-detail.js';
import { tileUniforms } from '../render/uniforms.js';
import { state } from '../state.js';
import { drawCalendar } from '../ui/calendar.js';
import { goToDay } from '../ui/timeline.js';
import { setView } from './modes.js';
import { eye, keys, walk } from './street.js';
import { cellIndex } from '../world/layout.js';

export const RESTING_VIEWS = {
  diorama: [0.785, 1.02],
  top: [0.785, 0.02],
  orbit: [0.785, 1.08],
};

export const fit = {
  w: 90,
  h: 60,
  x: 0,
  y: 0,
};

export const lookPoint = {
  x: 0,
  y: 1,
  z: 3,
};

export const HOME_POINT = [0, 1, 3];

export function updateLayout() {
  const w = innerWidth;
  const h = innerHeight;
  const wide = w > 820;
  let right = 0;
  let bot = 24;
  let t = wide && !state.present ? 40 : 24;

  if (!state.present) {
    const a = byId('side').getBoundingClientRect();
    const d = byId('dock').getBoundingClientRect();

    right = wide ? w - a.left : 0;
    bot = h - d.top;
    if (!wide) {
      t = byId('dYear').firstElementChild.getBoundingClientRect().bottom;
    }
  }

  if (!state.present) {
    byId('side').style.setProperty(
      '--room',
      Math.max(130, wide ? h - bot - 18 - 3 * 49 - 14 : h - t - 20) + 'px',
    );
  }

  if (state.story) {
    bot = h * 0.17;
  }
  state.viewBox = {
    w: Math.max(120, w - right),
    h: Math.max(120, h - t - bot),
    W: w,
    Hh: h,
    right,
    bot,
    t,
  };
  byId('walk').style.bottom = bot + 12 + 'px';
  byId('walk').style.left = (w - right) / 2 + 'px';
  state.renderer.setSize(w, h, false);
  state.streetCamera.aspect = w / h;
  state.streetCamera.updateProjectionMatrix();
  drawCalendar();
}
// Sharper shadows in the street, whole-island shadows everywhere else

export const restingView = (v) => {
  const a = state.viewBox.w / state.viewBox.h;

  return v === 'diorama' && a < 1.2 ? [0.785, Math.max(0.7, 0.5 + a * 0.43)] : RESTING_VIEWS[v];
};

// tall windows look from higher up
export function updateCamera(dt) {
  if (state.view === 'street') {
    const f =
      (keys.has('w') || keys.has('arrowup') ? 1 : 0) -
      (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    const s =
      (keys.has('d') || keys.has('arrowright') ? 1 : 0) -
      (keys.has('a') || keys.has('arrowleft') ? 1 : 0);

    if (f || s) {
      walk(f * dt * 9, s * dt * 9);
    }
    makeStreetDetail();
    shadowArea(eye.x, eye.z, 34);
    const g = state.topHeight[cellIndex(Math.floor(eye.x), Math.floor(eye.z))] + 1.7;

    eye.y += (g - eye.y) * (1 - Math.exp(-dt * 10));
    state.streetCamera.position.set(eye.x, eye.y, eye.z);
    state.streetCamera.lookAt(
      eye.x + Math.sin(eye.yaw) * Math.cos(eye.pitch),
      eye.y + Math.sin(eye.pitch),
      eye.z + Math.cos(eye.yaw) * Math.cos(eye.pitch),
    );
    state.streetCamera.updateMatrixWorld();
    const e = state.streetCamera.matrixWorld.elements;

    tileUniforms.uR.value.set(e[0], e[1], e[2]);
    tileUniforms.uV.value.set(e[4], e[5], e[6]);
    return;
  }

  if (state.cameraGoal) {
    const k = dt ? 1 - Math.exp(-dt * state.cameraPace) : 1;
    let d = state.cameraGoal[0] - state.theta;

    d -= Math.round(d / 6.2832) * 6.2832;
    state.theta += d * k;
    state.phi += (state.cameraGoal[1] - state.phi) * k;
    const [, , z = 1, p = HOME_POINT] = state.cameraGoal;

    state.zoom += (z - state.zoom) * k;
    lookPoint.x += (p[0] - lookPoint.x) * k;
    lookPoint.y += (p[1] - lookPoint.y) * k;
    lookPoint.z += (p[2] - lookPoint.z) * k;

    if (
      Math.abs(d) +
        Math.abs(state.cameraGoal[1] - state.phi) +
        Math.abs(z - state.zoom) +
        Math.abs(p[0] - lookPoint.x) +
        Math.abs(p[2] - lookPoint.z) <
      0.003
    ) {
      state.cameraGoal = null;
    }
  }

  // Frame the whole island with margin inside the free part of the window
  const c = Math.cos(state.phi);
  const s = Math.sin(state.phi);
  const sn = Math.sin(state.theta);
  const cs = Math.cos(state.theta);
  let x0 = 1e9;
  let x1 = -1e9;
  let y0 = 1e9;
  let y1 = -1e9;

  shadowArea(0, 0, 116);

  for (let i = 0; i < state.islandBounds.length; i += 3) {
    const X = state.islandBounds[i];
    const Y = state.islandBounds[i + 1];
    const Z = state.islandBounds[i + 2];
    const a = X * cs - Z * sn;
    const b = -X * sn * c + Y * s - Z * cs * c;

    if (a < x0) {
      x0 = a;
    }
    if (a > x1) {
      x1 = a;
    }
    if (b < y0) {
      y0 = b;
    }
    if (b > y1) {
      y1 = b;
    }
  }

  const sk = dt ? 1 - Math.exp(-dt * 6) : 1;
  const wide = state.viewBox.right > 0;

  fit.w += ((x1 - x0) / 2 / (wide ? 0.9 : 0.96) - fit.w) * sk;
  fit.h += ((y1 - y0) / 2 / 0.93 - fit.h) * sk;
  fit.x += ((x0 + x1) / 2 - fit.x) * sk;
  fit.y += ((y0 + y1) / 2 - fit.y) * sk;
  const fw = smoothstep(0.5, 1, state.zoom);
  const lx = lookPoint.x * cs - lookPoint.z * sn;
  const ly = -lookPoint.x * sn * c + lookPoint.y * s - lookPoint.z * cs * c;
  const mx = (fit.x - lx) * fw;
  const my = (fit.y - ly) * fw + state.cameraLift;

  state.viewHalfHeight =
    Math.max(
      (fit.h * state.viewBox.Hh) / state.viewBox.h,
      (fit.w * state.viewBox.Hh) / state.viewBox.w,
    ) * state.zoom;
  const asp = state.viewBox.W / state.viewBox.Hh;
  const px = (state.viewHalfHeight * 2) / state.viewBox.Hh;
  const ox = (state.viewBox.right / 2) * px + mx;
  const oy = ((state.viewBox.bot - state.viewBox.t) / 2) * px - my;

  Object.assign(state.orthoCamera, {
    left: -state.viewHalfHeight * asp + ox,
    right: state.viewHalfHeight * asp + ox,
    top: state.viewHalfHeight - oy,
    bottom: -state.viewHalfHeight - oy,
    far: 700,
  });
  state.orthoCamera.position.set(
    lookPoint.x + Math.sin(state.theta) * s * 300,
    c * 300 + lookPoint.y,
    lookPoint.z + Math.cos(state.theta) * s * 300,
  );
  state.orthoCamera.up.set(0, 1, 0);
  if (state.phi < 0.04) {
    state.orthoCamera.up.set(-Math.sin(state.theta), 0, -Math.cos(state.theta));
  }
  state.orthoCamera.lookAt(lookPoint.x, lookPoint.y, lookPoint.z);
  state.orthoCamera.updateProjectionMatrix();
  state.orthoCamera.updateMatrixWorld();
  const e = state.orthoCamera.matrixWorld.elements;
  const A = tileUniforms.uR.value.set(e[0], e[1], e[2]);
  const B = tileUniforms.uV.value.set(e[4], e[5], e[6]);
  const cols = Math.ceil((state.days.length + state.firstWeekday) / 7);
  // The sheet sits mid-screen in calendar view, and beside the title during the replay
  const small = state.viewBox.right
    ? Math.min(0.55 * state.viewBox.w, state.viewBox.w - 470)
    : 0.9 * state.viewBox.w;
  const sw = lerp(0.9 * state.viewBox.w, small, state.sheetPosition);

  tileUniforms.uCell.value = (sw * px) / cols;
  tileUniforms.uC.value
    .set(lookPoint.x, lookPoint.y, lookPoint.z)
    .addScaledVector(A, mx)
    .addScaledVector(B, my)
    .addScaledVector(
      B,
      state.sheetPosition * (state.viewBox.h * px * 0.5 - tileUniforms.uCell.value * 3.6),
    )
    .addScaledVector(
      A,
      state.viewBox.right ? state.sheetPosition * (state.viewBox.w / 2 - small / 2 - 16) * px : 0,
    );
}

export function jumpToGoal() {
  [state.theta, state.phi] = state.cameraGoal;
  state.zoom = state.cameraGoal[2] ?? 1;
  [lookPoint.x, lookPoint.y, lookPoint.z] = state.cameraGoal[3] ?? HOME_POINT;
  state.cameraGoal = null;
}

export function flyTo(p, z = 0.3) {
  if (state.view === 'street' || state.view === 'top') {
    setView('diorama');
  }
  if (state.inCalendar || state.calendarMorph) {
    goToDay(state.day);
  }
  state.tour = null;
  state.cameraPace = 3;
  state.cameraGoal = [state.theta, state.view === 'orbit' ? 1.08 : 1.02, z, p];
  if (reducedMotion) {
    jumpToGoal();
  }
}
