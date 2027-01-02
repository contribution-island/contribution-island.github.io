import { hash, lerp } from '../../lib/math.js';
import { state } from '../../state.js';
import { DIRT, QUARTERS, ROAD, cellIndex, nearestQuarter, terrain } from '../layout.js';

// Give every day a plot: streets first, then plots that face them
export function placeDays(build) {
  const plotFits = (x, z, w, over) => {
    for (let a = 0; a < w; a++) {
      for (let c = 0; c < w; c++) {
        const cell = cellIndex(x + a, z + c);

        if (
          !build.land[cell] ||
          (build.occupied[cell] &&
            !(over && build.occupied[cell] === 1 && terrain.lane[cell] === 1)) ||
          build.shoreDistance[cell] < 1.9
        ) {
          return false;
        }
      }
    }

    return true;
  };
  const anyCell = QUARTERS.map((quarter) => {
    let o;

    return () =>
      (o ??= build.cells
        .map(([x, z]) => ({
          x,
          z,
          r: Math.hypot(x - quarter.x, z - quarter.z),
        }))
        .sort((a, b) => a.r - b.r));
  });

  terrain.civic.forEach(
    (c) =>
      c &&
      c.c.forEach((i) => {
        if (!state.cellRefs[i] && build.kinds[i] === DIRT) {
          build.occupied[i] = 1;
        } else {
          c.bad = true;
        }
      }),
  );
  // Plots line up along the streets and face them
  const isRoad = (x, z) => build.kinds[cellIndex(x, z)] === ROAD;
  const lots = QUARTERS.map((quarter, quarterIndex) => {
    const o = [];

    for (let x = quarter.x - 48; x < quarter.x + 48; x++) {
      for (let z = quarter.z - 48; z < quarter.z + 48; z++) {
        if (!build.land[cellIndex(x, z)] || build.occupied[cellIndex(x, z)]) {
          continue;
        }
        let f = -1;
        const side = [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ];

        for (let e = 0; e < 4 && f < 0; e++) {
          const [a, b] = side[e];
          let c = 0;

          for (let g = 1; g < 4; g++) {
            c += isRoad(x + (a ? (a > 0 ? 5 : -1) : g), z + (b ? (b > 0 ? 5 : -1) : g));
          }

          if (c === 3) {
            f = e;
          }
        }

        const ax = (((x - quarter.x - 1) % 5) + 5) % 5;
        const az = (((z - quarter.z - 1) % 5) + 5) % 5;
        const loose =
          f < 0 ? ax || az : quarterIndex === 1 || quarterIndex === 2 ? (f % 2 ? az : ax) : 0;

        o.push({
          x,
          z,
          f: f < 0 ? undefined : f,
          r:
            Math.hypot(x + 2.5 - quarter.x, z + 2.5 - quarter.z) +
            (f < 0 ? 15 : 0) +
            (loose ? 34 : 0) +
            (nearestQuarter(x + 2, z + 2) === quarterIndex ? 0 : 45) +
            hash(x, z, quarterIndex + 70) * (quarterIndex ? 1 : 2.5),
        });
      }
    }

    return o.sort((a, b) => a.r - b.r);
  });
  const groves = QUARTERS.map((quarter, quarterIndex) => {
    const f = (quarterIndex < 2 ? [41, -41] : [-41, 41]).map((v) => v * terrain.k);
    const e = [lerp(f[0], quarter.x, 0.22), lerp(f[1], quarter.z, 0.22)];
    const o = [];

    for (let x = -105; x < 105; x += 3) {
      for (let z = -105; z < 105; z += 3) {
        o.push({
          x,
          z,
          r: Math.hypot(x - e[0], z - e[1]) + hash(x, z, 80) * 2,
        });
      }
    }

    return o.sort((a, b) => a.r - b.r);
  });

  state.days.forEach((d, dayIndex) => {
    const home = d.bin > 1;
    let w = home ? 5 : 3;
    let s;

    for (const pool of [
      home ? lots[d.q] : groves[d.q],
      ...(home ? [lots[(d.q + 1) % 4], lots[(d.q + 3) % 4], lots[(d.q + 2) % 4]] : []),
      groves[(d.q + 1) % 4],
      groves[(d.q + 2) % 4],
    ]) {
      s = pool.find((s) => plotFits(s.x, s.z, w));
      if (s) {
        break;
      }
    }

    if (!s) {
      s =
        anyCell[d.q]().find((s) => plotFits(s.x, s.z, w)) ||
        anyCell[d.q]().find((s) => plotFits(s.x, s.z, w, true));
    } // last resort: build over an unused lane

    if (!s && home) {
      s =
        anyCell[d.q]().find((s) => plotFits(s.x, s.z, (w = 4), true)) ||
        anyCell[d.q]().find((s) => plotFits(s.x, s.z, (w = 3), true));
    } // packed years use smaller plots

    if (!s) {
      state.sites.push(null);
      return;
    }

    const c = w / 2;
    const hs = [];

    for (let a = 0; a < w; a++) {
      for (let e = 0; e < w; e++) {
        const cell = cellIndex(s.x + a, s.z + e);

        hs.push(build.heights[cell]);
        build.occupied[cell] = 2;
        build.kinds[cell] = DIRT;
        state.cellRefs[cell] = {
          day: dayIndex,
        };
        build.landTime[cell] = dayIndex - 1;
      }
    }

    if (home) {
      build.levelPlot(s.x, s.z, w, hs.sort((a, b) => a - b)[hs.length >> 1]);
    }
    state.sites.push({
      home,
      x: s.x + c,
      z: s.z + c,
      w,
      f: home ? s.f : undefined,
      y: build.heights[cellIndex(s.x + 1, s.z + 1)],
    });

    if (home && s.f !== undefined) {
      const [a, b] = [
        [2, 4],
        [4, 2],
        [2, 0],
        [0, 2],
      ][s.f];

      build.doorPaths.add(cellIndex(s.x + a, s.z + b));
    }
  });
  // A street is only laid where somebody lives, so a quiet year stays countryside
}
