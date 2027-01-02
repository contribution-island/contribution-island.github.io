import { STAGES } from '../../data/scale.js';
import { hash } from '../../lib/math.js';
import { state } from '../../state.js';
import { building } from '../building-models.js';
import { cellIndex } from '../layout.js';
import { PALETTE } from '../palette.js';

// The tree, house or tower each day earned
export function buildDays(build) {
  state.days.forEach((d, dayIndex) => {
    const site = state.sites[dayIndex];

    if (!site) {
      return;
    }
    const tt = dayIndex + 0.3;

    build.dataTag = 100 * (build.dayMonths[dayIndex] + 1) + 10 * (d.q + 1) + d.bin + 1;

    if (d.bin === 0) {
      for (let q = 0; q < 3; q++) {
        build.addBox(
          site.x - 1 + hash(dayIndex, q, 21) * 2,
          build.heights[
            cellIndex(
              Math.floor(site.x - 1 + hash(dayIndex, q, 21) * 2),
              Math.floor(site.z - 1 + hash(dayIndex, q, 22) * 2),
            )
          ],
          site.z - 1 + hash(dayIndex, q, 22) * 2,
          0.3,
          0.4,
          0.3,
          '#efe9d2',
          tt,
        );
      }

      site.top = site.y + 1;
      return;
    }

    if (d.bin === 1) {
      const trees = Math.min(3, Math.ceil(d.n / Math.max(1, state.thresholdScale)));

      for (let q = 0; q < trees; q++) {
        // one tree per contribution
        const a = q * 2.1 + hash(dayIndex, 3) * 6;
        const x = site.x + (trees > 1 ? Math.cos(a) * 0.95 : 0);
        const z = site.z + (trees > 1 ? Math.sin(a) * 0.95 : 0);
        const y = build.heights[cellIndex(Math.floor(x), Math.floor(z))];
        const hh = 1 + hash(dayIndex, q, 4) * 1.5;
        const col =
          d.q === 3 && hash(dayIndex, q, 6) < 0.4
            ? PALETTE.ochre
            : PALETTE.forest[Math.floor(hash(dayIndex, q, 5) * 3)];

        build.addBox(x, y, z, 0.4, hh + 0.4, 0.4, PALETTE.wood, tt);

        if (d.q % 3 === 0) {
          build.addBox(x, y + hh, z, 1.9, 0.9, 1.9, col, tt, 0.3);
          build.addBox(x, y + hh + 0.9, z, 1.3, 0.9, 1.3, col, tt, 0.3);
          build.addBox(x, y + hh + 1.8, z, 0.6, 0.9, 0.6, col, tt, 0.3);
        } else {
          build.addBox(x, y + hh, z, 1.9, 1.5, 1.9, col, tt, 0.3);
          build.addBox(x, y + hh + 1.5, z, 1.1, 0.7, 1.1, col, tt, 0.3);
        }
      }

      site.top = site.y + 4;
      return;
    }

    site.y = build.heights[cellIndex(Math.floor(site.x), Math.floor(site.z))];
    // Styles overlap: early days of an era may still build in the previous one
    const from = STAGES[d.stage][0];
    const to = STAGES[d.stage + 1]?.[0] ?? from * 2;
    const age = (d.sum - from) / (to - from);
    const st = d.stage && hash(dayIndex, 14) > 0.35 + age * 2.6 ? d.stage - 1 : d.stage;
    const turn = site.f ?? Math.floor(hash(dayIndex, 15) * 4);

    d.style = st;
    const spin = (x, z) =>
      turn === 0 ? [x, z] : turn === 1 ? [z, -x] : turn === 2 ? [-x, -z] : [-z, x];

    site.top =
      site.y +
      building(
        (x, y, z, w, h, e, c, k = 0) => {
          const [a, b] = spin(x, z);

          if (k === 3) {
            state.windowPanes.push([
              site.x + a,
              site.y + y,
              site.z + b,
              turn % 2 ? e : w,
              h,
              turn % 2 ? w : e,
              dayIndex,
            ]);
          }

          build.addBox(
            site.x + a,
            site.y + y,
            site.z + b,
            turn % 2 ? e : w,
            h,
            turn % 2 ? w : e,
            c,
            tt + y * 0.05,
            k,
          );
        },
        d.n / state.thresholdScale,
        st,
        (i) => hash(dayIndex, i, 77),
        false,
        (x, y, z) => {
          const [a, b] = spin(x, z);

          for (let p = 0; p < 4; p++) {
            state.particleSources.push([site.x + a, site.y + y, site.z + b, 0, tt + 3]);
          }
        },
        (x, y, z, size, c, a) => {
          const [e, b] = spin(x, z);

          build.lightPool(site.x + e, site.y + y, site.z + b, size, tt + 1, c, a);
        },
        (x, y, z, size, c, a) => {
          const [e, b] = spin(x, z);

          build.lightHalo(site.x + e, site.y + y, site.z + b, size, tt + 2, c, a);
        },
      );
  });
  state.sites.forEach((site) => {
    if (site) {
      for (let a = 0; a < site.w; a++) {
        for (let c = 0; c < site.w; c++) {
          const cell = cellIndex(
            Math.floor(site.x - site.w / 2 + a + 0.01),
            Math.floor(site.z - site.w / 2 + c + 0.01),
          );

          if (site.top > site.y + 12) {
            state.islandBounds.push(site.x, site.top, site.z);
          }

          if (site.w < 5 || (a && c && a < 4 && c < 4)) {
            state.topHeight[cell] = Math.max(state.topHeight[cell], site.top);
          }
        }
      }
    }
  });

  // Landmarks
}
