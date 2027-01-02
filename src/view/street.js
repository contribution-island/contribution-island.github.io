import { state } from '../state.js';
import { QUARTERS, cellIndex } from '../world/layout.js';

// clock: a running calendar/island morph
export const eye = {
  x: 0,
  z: 0,
  y: 4,
  yaw: 0,
  pitch: 0,
  q: 0,
};

export const keys = new Set();

export function walk(f, s) {
  const x = eye.x + Math.sin(eye.yaw) * f - Math.cos(eye.yaw) * s;
  const z = eye.z + Math.cos(eye.yaw) * f + Math.sin(eye.yaw) * s;
  const g = state.topHeight[cellIndex(Math.floor(eye.x), Math.floor(eye.z))];
  const ok = (a, b) => {
    const q = state.topHeight[cellIndex(Math.floor(a), Math.floor(b))];

    return q > -50 && q - g < 1.6;
  };

  if (ok(x + Math.sign(x - eye.x) * 0.5, eye.z)) {
    eye.x = x;
  }
  if (ok(eye.x, z + Math.sign(z - eye.z) * 0.5)) {
    eye.z = z;
  }
}

export function standInTown(n) {
  const quarter = QUARTERS[n % 4];

  eye.q = n % 4;
  const a = [0, 1.57, 3.14, -1.57][n % 4];

  eye.x = quarter.x + Math.sin(a + 3.1416) * 5 + Math.cos(a) * 2.4;
  eye.z = quarter.z + Math.cos(a + 3.1416) * 5 - Math.sin(a) * 2.4;
  const t = state.topHeight[cellIndex(Math.floor(eye.x), Math.floor(eye.z))];

  if (
    t < -50 ||
    state.cellRefs[cellIndex(Math.floor(eye.x), Math.floor(eye.z))]?.day !== undefined
  ) {
    eye.x = quarter.x;
    eye.z = quarter.z;
  }

  eye.yaw = a;
  eye.pitch = 0.1;
  state.streetDetailAt = [1e9, 1e9];
  eye.y = state.topHeight[cellIndex(Math.floor(eye.x), Math.floor(eye.z))] + 1.7;
}
