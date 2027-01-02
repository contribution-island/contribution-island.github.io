import { LANDMARKS } from '../../data/plan-year.js';
import { hash, lerp } from '../../lib/math.js';
import { state } from '../../state.js';
import { building } from '../building-models.js';
import { LANDMARK_MODELS } from '../landmark-models.js';
import { LANDMARK_SPOTS, cellIndex, nearestQuarter } from '../layout.js';
import { PALETTE } from '../palette.js';

// Castle, obelisk, palace, tallest tower and lighthouse
export function buildLandmarks(build) {
  state.builtAt = {};
  build.dataTag = 0;
  state.landmarkPoints = {};

  for (const g of LANDMARKS) {
    const u = state.unlocked[g.id];

    if (g.id === 'tower') {
      state.builtAt.tower = u;
      if (u === undefined || !build.towerPlot || !build.isLand(build.towerPlot.c[40])) {
        continue;
      }
      const d = state.days[u];
      const fr = Math.max(u, build.landTime[build.towerPlot.c[40]] + 2);
      const x = build.towerPlot.x + 4.5;
      const z = build.towerPlot.z + 4.5;

      build.dataTag = 10 * (nearestQuarter(x, z) + 1);
      const h = building(
        (a, y, c, w, e, f, col, k = 0) =>
          build.addBox(x + a, build.towerPlot.h + y, z + c, w, e, f, col, fr + y * 0.1, k),
        d.n / state.thresholdScale,
        d.stage,
        (i) => hash(u, i, 77),
        true,
        () => {},
        (a, y, c, si, col, al) =>
          build.lightPool(x + a, build.towerPlot.h + y, z + c, si, fr + 3, col, al),
        (a, y, c, si, col, al) =>
          build.lightHalo(x + a, build.towerPlot.h + y, z + c, si, fr + 3, col, al),
      );

      state.landmarkPoints.tower = [x, build.towerPlot.h + 12, z];
      state.islandBounds.push(x, build.towerPlot.h + h, z);

      for (let a = 2; a < 7; a++) {
        for (let c = 2; c < 7; c++) {
          state.topHeight[cellIndex(build.towerPlot.x + a, build.towerPlot.z + c)] =
            build.towerPlot.h + h;
        }
      }

      build.dataTag = 0;
      continue;
    }

    if (g.id === 'light') {
      continue;
    }
    const [x, z, r] = LANDMARK_SPOTS[g.id];
    const cell = cellIndex(x, z);

    if (!build.isLand(cell)) {
      continue;
    }
    const from = u === undefined ? 1e6 : Math.max(u, build.landTime[cell] + 2);

    state.builtAt[g.id] = from;

    if (u === undefined) {
      if (g.id === 'palace' && state.days[build.dayCount - 1].act > 120) {
        build.addBox(
          x + 0.5,
          build.heights[cell],
          z + 0.5,
          11,
          0.25,
          9,
          '#a9a48f',
          build.landTime[cell] + 1,
        );
      }

      continue;
    }

    let hi = 0;

    LANDMARK_MODELS[g.id](
      (a, y, c, w, h, d, col, k = 0) => {
        hi = Math.max(hi, y + h);
        build.addBox(
          x + 0.5 + a,
          build.heights[cell] + y,
          z + 0.5 + c,
          w,
          h,
          d,
          col,
          from + y * 0.12,
          k,
        );
      },
      state.days[build.dayCount - 1].best,
    );

    if (g.id === 'castle') {
      for (const [a, c] of [
        [0, 7.4],
        [7.4, 0],
        [-7.4, 0],
        [0, -7.4],
        [5, 5],
        [-5, 5],
        [5, -5],
      ]) {
        build.lightPool(
          x + 0.5 + a,
          build.heights[cell] + 0.4,
          z + 0.5 + c,
          9,
          from + 4,
          '#ffb35c',
          0.5,
        );
      }
    }

    if (g.id === 'gold') {
      build.lightPool(x + 0.5, build.heights[cell] + 0.5, z + 0.5, 15, from + 4, '#ffc25a', 0.8);
      build.lightHalo(
        x + 0.5,
        build.heights[cell] + hi * 0.6,
        z + 0.5,
        13,
        from + 4,
        '#ffc85e',
        0.3,
      );
    }

    if (g.id === 'palace') {
      build.lightPool(x + 0.5, build.heights[cell] + 0.7, z + 0.5, 18, from + 4, '#ffc97a', 0.6);
    }

    for (let a = -r + 1; a < r; a++) {
      for (let c = -r + 1; c < r; c++) {
        const e = Math.max(Math.abs(a), Math.abs(c));

        state.topHeight[cellIndex(x + a, z + c)] = Math.max(
          state.topHeight[cellIndex(x + a, z + c)],
          build.heights[cell] +
            (g.id === 'castle'
              ? e < 4
                ? 17
                : 7
              : g.id === 'gold'
                ? e < 2
                  ? hi
                  : 1
                : g.id === 'palace'
                  ? 8
                  : 3),
        );
      }
    }
  }

  // Lighthouse islet and its bridge
  let shoreZ = 0;

  for (let z = 0; z < 112; z++) {
    if (build.land[cellIndex(2, z)]) {
      shoreZ = z;
    }
  }
  state.lighthouseIsle = {
    x: 2.5,
    z: shoreZ + 14.5,
  };
  const lighthouseDay = state.unlocked.light;

  if (lighthouseDay !== undefined) {
    state.builtAt.light = lighthouseDay;
    build.lightHalo(
      state.lighthouseIsle.x,
      15.4,
      state.lighthouseIsle.z + 1,
      9,
      lighthouseDay + 3,
      '#ffe9a8',
      0.8,
    );
    build.lightPool(
      state.lighthouseIsle.x,
      2,
      state.lighthouseIsle.z,
      11,
      lighthouseDay + 3,
      '#ffc27a',
      0.45,
    );
    LANDMARK_MODELS.light((a, y, c, w, h, d, col, k = 0) =>
      build.addBox(
        state.lighthouseIsle.x + a,
        2 + y,
        state.lighthouseIsle.z + c,
        w,
        h,
        d,
        col,
        lighthouseDay + Math.max(0, y) * 0.12,
        k,
      ),
    );

    for (let a = -6; a <= 6; a++) {
      for (let c = -6; c <= 6; c++) {
        if (Math.hypot(a, c) < 6) {
          const cell = cellIndex(2 + a, shoreZ + 14 + c);

          state.topHeight[cell] = Math.hypot(a, c - 1) < 2.3 ? 17 : 2;
          state.cellRefs[cell] = {
            goal: 'light',
          };
        }
      }
    }

    const i0 = cellIndex(2, shoreZ);

    if (build.isLand(i0)) {
      const a = shoreZ + 1;
      const b = state.lighthouseIsle.z - 5.5;
      const n = Math.ceil(b - a) + 1;
      const h0 = build.heights[i0];
      const t0 = Math.max(lighthouseDay, build.landTime[i0]) + 1;

      for (let q = 0; q < n; q++) {
        const f = q / (n - 1);
        const y = lerp(h0, 2, f) - 0.3 + Math.sin(f * Math.PI) * 0.8;
        const z = a + q - 0.3;

        build.addBox(2.5, y, z, 2.2, 0.3, 0.9, PALETTE.wood, t0 + q * 0.3);

        for (const s of [-1, 1]) {
          build.addBox(2.5 + s, y + 0.3, z, 0.16, 0.9, 1, PALETTE.earth, t0 + q * 0.3);
        }
      }
    }
  }
}
