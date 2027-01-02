import { hash } from '../lib/math.js';
import { boxesToMesh, createBlockMaterial } from './block-material.js';
import { state } from '../state.js';
import { eye } from '../view/street.js';
import { cellIndex } from '../world/layout.js';
import { PALETTE } from '../world/palette.js';

// Close-up detail, built only around the walker
export function makeStreetDetail(force) {
  if (!force && Math.hypot(eye.x - state.streetDetailAt[0], eye.z - state.streetDetailAt[1]) < 7) {
    return;
  }

  state.streetDetailAt = [eye.x, eye.z];

  if (state.streetDetail) {
    state.scene.remove(state.streetDetail);
    state.streetDetail.geometry.dispose();
    state.streetDetail.material.dispose();
    state.streetDetail = null;
  }

  if (state.view !== 'street') {
    return;
  }
  const o = [];
  const b = (x, y, z, w, h, d, c, k = 0) => o.push([x, y, z, w, h, d, c, -1, k]);
  const R2 = 22 * 22;

  for (const [x, y, z, w, h, d, t] of state.windowPanes) {
    if (t > state.day || (x - eye.x) ** 2 + (z - eye.z) ** 2 > R2) {
      continue;
    }
    const side = w < d;
    const l = side ? d : w;
    const f = (a, yy, ll, hh, p, c) =>
      side ? b(x, y + yy, z + a, p, hh, ll, c) : b(x + a, y + yy, z, ll, hh, p, c);
    const c = '#e9e0cb';

    f(-l / 2 - 0.04, -0.05, 0.09, h + 0.1, 0.26, c);
    f(l / 2 + 0.04, -0.05, 0.09, h + 0.1, 0.26, c);
    f(0, h, l + 0.2, 0.1, 0.3, c);
    f(0, -0.12, l + 0.28, 0.1, 0.38, '#b9ab8e');
    f(0, 0, 0.05, h, 0.14, c);
    f(0, h * 0.5, l, 0.05, 0.14, c);

    if (hash(x * 9, y * 9, z * 9) < 0.28) {
      const s = 0.05;

      f(0, -0.02, l * 0.9, 0.18, 0.42, '#8a5f45');

      for (let e = -1; e <= 1; e++) {
        f(
          e * l * 0.28,
          0.14,
          0.14,
          0.16,
          0.4 + s,
          ['#c98a78', '#d9b34c', '#e8e0cc'][
            (e + 1 + Math.floor(x)) % 3 < 0 ? 0 : (e + 1 + Math.floor(Math.abs(x))) % 3
          ],
        );
      }
    }
  }

  for (let x = Math.floor(eye.x) - 15; x < eye.x + 15; x++) {
    for (let z = Math.floor(eye.z) - 15; z < eye.z + 15; z++) {
      const cell = cellIndex(x, z);

      if (
        state.groundHeight[cell] < -50 ||
        state.topHeight[cell] > state.groundHeight[cell] + 0.6
      ) {
        continue;
      }

      const g = state.softGround[cell];
      const y = state.groundHeight[cell];

      if (g === 1) {
        for (let q = 0; q < 5; q++) {
          const a = hash(x, z, q + 80);
          const c = hash(x, z, q + 90);

          b(
            x + a,
            y,
            z + c,
            0.05,
            0.12 + hash(x, z, q + 100) * 0.2,
            0.05,
            q % 2 ? '#7fa85f' : '#5f8a49',
            0.3,
          );
        }
      }

      if (g === 1 && hash(x, z, 110) < 0.06) {
        b(x + 0.5, y, z + 0.5, 0.4, 0.22, 0.34, PALETTE.stone);
      }

      if (g === 2 && hash(x, z, 111) < 0.3) {
        b(x + hash(x, z, 112) * 0.8, y, z + hash(x, z, 113) * 0.8, 0.22, 0.05, 0.18, '#8c8577');
      }
    }
  }

  state.sites.forEach((site, dayIndex) => {
    if (
      !site ||
      site.f === undefined ||
      dayIndex > state.day ||
      (site.x - eye.x) ** 2 + (site.z - eye.z) ** 2 > R2
    ) {
      return;
    }

    const [a, c] = [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0],
    ][site.f];
    const e = hash(dayIndex, 17);
    const x = site.x + a * 2.2 + c * 1.1;
    const z = site.z + c * 2.2 + a * 1.1;
    const y = site.y;

    if (e < 0.3) {
      b(x, y, z, 0.12, 1.5, 0.12, PALETTE.wood);
      b(x, y + 1.15, z, a ? 0.1 : 0.8, 0.5, a ? 0.8 : 0.1, PALETTE.pale);
    } else if (e < 0.65) {
      b(x, y, z, 0.42, 0.4, 0.42, '#9b5f45');
      b(x, y + 0.4, z, 0.5, 0.45, 0.5, PALETTE.forest[2], 0.3);
    } else if (e < 0.8) {
      b(x, y, z, 0.55, 0.8, 0.55, PALETTE.wood);
      b(x, y + 0.3, z, 0.6, 0.1, 0.6, PALETTE.dark);
    }
  });
  if (!o.length) {
    return;
  }
  state.streetDetail = boxesToMesh(o, createBlockMaterial());
  state.streetDetail.castShadow = state.streetDetail.receiveShadow = true;
  state.scene.add(state.streetDetail);
  state.shadowsDirty = true;
}
