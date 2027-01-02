import { state } from '../../state.js';
import { QUARTERS, cellIndex, nearestQuarter } from '../layout.js';
import { LAMP_STYLES, PALETTE } from '../palette.js';

// Lamps, squares and parks
export function furnishTowns(build) {
  for (const [x, z] of build.lamps) {
    const cell = cellIndex(x, z);

    if (!build.isLand(cell)) {
      continue;
    }
    const t = build.landTime[cell] + 1;
    const h = build.heights[cell];
    const s = state.townStages[nearestQuarter(x, z)];
    const [p, l] = LAMP_STYLES[s];

    build.dataTag = 10 * (nearestQuarter(x, z) + 1);
    build.addBox(x + 0.5, h, z + 0.5, 0.18, 2.1, 0.18, p, t);
    build.addBox(x + 0.5, h + 2.1, z + 0.5, 0.42, 0.42, 0.42, l, t, 3.4);
    build.lightPool(x + 0.5, h, z + 0.5, 6.5, t, s > 5 ? '#bfe8dc' : '#ffac55', 0.55);
    build.lightHalo(x + 0.5, h + 2.3, z + 0.5, 2, t, l, 0.55);
  }

  QUARTERS.forEach((quarter, quarterIndex) => {
    const cell = cellIndex(quarter.x, quarter.z);

    if (!build.isLand(cell) || !build.homesPerTown[quarterIndex]) {
      return;
    }
    const y = build.heights[cell];
    const t = build.landTime[cell] + 2;
    const s = state.townStages[quarterIndex];
    const b = (x, yy, z, w, h, d, c, k = 0) =>
      build.addBox(quarter.x + x, y + yy, quarter.z + z, w, h, d, c, t, k);

    build.dataTag = 10 * (quarterIndex + 1);

    if (s < 4) {
      b(0, 0, 0, 1.8, 0.9, 1.8, PALETTE.stone);
      b(0, 0.5, 0, 1.2, 0.45, 1.2, PALETTE.water, 2);
      for (const e of [-0.8, 0.8]) {
        b(e, 0.9, 0, 0.2, 1.5, 0.2, PALETTE.wood);
      }
      b(0, 2.4, 0, 2.3, 0.3, 1.6, PALETTE.terra);

      for (const [x, z, c] of [
        [-2.9, 2.6, PALETTE.terra],
        [2.8, 2.7, PALETTE.blue],
        [2.8, -2.8, PALETTE.gold],
      ]) {
        b(x, 0, z, 1.5, 0.8, 1, PALETTE.wood);
        for (const e of [-0.65, 0.65]) {
          b(x + e, 0.8, z, 0.12, 1, 0.12, PALETTE.wood);
        }
        b(x, 1.8, z, 1.8, 0.25, 1.4, c);
        b(x - 0.3, 0.8, z, 0.5, 0.3, 0.5, '#c98a78');
      }
    } else if (s === 4) {
      b(0, 0, 0, 1.6, 0.6, 1.6, PALETTE.stone);
      b(0, 0.6, 0, 0.7, 4, 0.7, '#8c5646');
      b(0, 4.6, 0, 1.1, 1.1, 1.1, PALETTE.ivory, 3.4);
      b(0, 5.7, 0, 1.4, 0.4, 1.4, PALETTE.dark);
    } else if (s === 5) {
      b(0, 0, 0, 4, 0.5, 4, '#b5b2a8');
      b(0, 0.2, 0, 3.3, 0.42, 3.3, PALETTE.water, 2);
      b(0, 0.5, 0, 0.8, 1.1, 0.8, '#c9c5ba');

      for (let p = 0; p < 3; p++) {
        state.particleSources.push([quarter.x, y + 1.6, quarter.z, 3, t + 1]);
      }
    } else {
      b(0, 0, 0, 3, 0.4, 3, '#cfd3cf');
      b(0, 0.4, 0, 1.6, 0.5, 1.6, '#aebbbd');
      [1, 0.8, 0.6].forEach((w, e) => {
        b(0, 0.9 + e * 1.9, 0, w, 1.5, w, '#cfd3cf');
        b(0, 2.4 + e * 1.9, 0, w + 0.15, 0.4, w + 0.15, '#d8f3ea', 3.4);
      });
      build.lightHalo(quarter.x, y + 5, quarter.z, 6, t, '#c8f2e6', 0.5);
    }

    for (const [x, z] of [
      [-3.3, 0],
      [3.3, 0.2],
    ]) {
      b(x, 0, z, 0.5, 0.45, 1.7, PALETTE.wood);
      b(x + Math.sign(x) * 0.22, 0.45, z, 0.1, 0.5, 1.7, PALETTE.wood);
    }

    build.lightPool(quarter.x, y, quarter.z, 13, t, s > 5 ? '#bfe8dc' : '#ffac55', 0.5);
  });
  build.civicPlots.forEach((plot, quarterIndex) => {
    if (!plot || plot.tower || build.homesPerTown[quarterIndex] < 4 || !build.isLand(plot.c[40])) {
      return;
    }

    const t = build.landTime[plot.c[40]] + 2;
    const b = (x, y, z, w, h, d, e, k = 0) =>
      build.addBox(plot.x + 4.5 + x, plot.h + y, plot.z + 4.5 + z, w, h, d, e, t, k);

    build.dataTag = 10 * (quarterIndex + 1);
    b(0, -0.35, 0, 3.4, 0.45, 3.4, PALETTE.stone);
    b(0, -0.2, 0, 2.8, 0.42, 2.8, PALETTE.water, 2);

    for (const a of [-1, 1]) {
      b(a * 4, 0, 0, 0.7, 0.7, 6, PALETTE.forest[1], 0.3);
      b(0, 0, a * 4, 4.4, 0.7, 0.7, PALETTE.forest[1], 0.3);
      b(a * 2.6, 0, a * 2.6, 1.5, 0.4, 0.5, PALETTE.wood);

      for (let e = -2; e <= 2; e++) {
        b(
          a * 3,
          0,
          e * 0.8,
          0.35,
          0.4,
          0.35,
          ['#c98a78', '#d9b34c', '#e6dcc2'][(e + quarterIndex + 2) % 3],
        );
      }
    }
  });

  // Each day's object
}
