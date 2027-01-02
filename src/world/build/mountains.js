import { parseDate } from '../../lib/format.js';
import { hash, lerp, noise } from '../../lib/math.js';
import { state } from '../../state.js';
import { BEACH, ROAD, ROCK, SQRT_HALF, WATER, cellIndex, terrain } from '../layout.js';

// Months shape one connected range, each peak beside its season's town
export function raiseMountains(build) {
  const monthTotals = Array(12).fill(0);
  const monthEnds = Array(12).fill(-1);

  state.days.forEach((d, dayIndex) => {
    const m = parseDate(d.date).getMonth();

    monthTotals[m] += d.n;
    monthEnds[m] = dayIndex;
  });
  build.monthDone = (m) =>
    monthEnds[m] >= 0 && (build.yearComplete || monthEnds[m] < build.dayCount - 1);
  const peakHeights = monthTotals.map((n, m) =>
    build.monthDone(m) ? 6 + 15 * Math.min(1, Math.pow(n / 480, 0.85)) : 0,
  );
  const peaks = peakHeights.map((h, m) => {
    const v = 46 - ((m + 0.5) / 12) * 92 + (hash(m, 91) - 0.5) * 4;
    const u = -57 + v * v * 0.005 + (hash(m, 92) - 0.5) * 10;
    const k = terrain.k;

    return {
      h: h * Math.sqrt(k),
      x: (u + v) * SQRT_HALF * k,
      z: (u - v) * SQRT_HALF * k,
      r: (4.5 + h * 0.33) * k,
      pow: 1 + hash(m, 93) * 0.75,
      lean: hash(m, 94) * 6.28,
      skew: 0.25 + hash(m, 96) * 0.3,
      spur: hash(m, 97) * 6.28,
    };
  });

  for (const [x, z] of build.cells) {
    const cell = cellIndex(x, z);
    const u = ((x + z) * SQRT_HALF) / terrain.k;
    let rise = 0;
    let m = 0;
    let d = 0;

    if (u > -24) {
      continue;
    }
    const wob = 1 + noise(x * 0.16, z * 0.16, 8) * 0.34 + noise(x * 0.4, z * 0.4, 9) * 0.16;

    peaks.forEach((p, k) => {
      if (!p.h) {
        return;
      }
      const dx = x - p.x;
      const dz = z - p.z;
      const a = Math.atan2(dz, dx);
      const q =
        Math.hypot(dx, dz) *
        wob *
        (1 + p.skew * Math.cos(a - p.lean)) *
        (1 - 0.2 * Math.cos(3 * (a - p.spur)));
      let h = p.h * Math.pow(Math.max(0, 1 - q / p.r), p.pow);
      // a saddle joins each peak to the next; some are high ridges, some are passes
      const n = peaks[k + 1];

      if (n?.h) {
        const ex = n.x - p.x;
        const ez = n.z - p.z;
        const t = Math.max(0, Math.min(1, (dx * ex + dz * ez) / (ex * ex + ez * ez)));
        const g = Math.hypot(dx - ex * t, dz - ez * t) * wob;
        const c =
          lerp(p.h, n.h, t) *
          (0.3 + hash(k, 98) * 0.38) *
          Math.max(0, 1 - g / (4 * terrain.k + 1.5));

        if (c > h && t < 0.5) {
          h = c;
        } else if (c > rise && t >= 0.5) {
          rise = c;
          m = k + 1;
          d = g;
        }
      }

      if (h > rise) {
        rise = h;
        m = k;
        d = q;
      }
    });

    if (rise > 1.2 && build.kinds[cell] !== WATER && build.kinds[cell] !== ROAD && u < -28) {
      build.heights[cell] = Math.max(build.heights[cell], Math.round(build.heights[cell] + rise));
      build.kinds[cell] = ROCK;
      build.occupied[cell] = 1;
      build.mountainTime.set(cell, monthEnds[m] - 4 + d * 0.35);
      state.cellRefs[cell] = {
        month: m,
        n: monthTotals[m],
        rise,
      };
    }
  }

  for (const [x, z] of build.cells) {
    const cell = cellIndex(x, z);

    if (build.kinds[cell] === WATER || build.kinds[cell] === ROAD || build.kinds[cell] === BEACH) {
      build.occupied[cell] = 1;
    }
  }
}
