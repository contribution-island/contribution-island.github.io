import { parseDate } from '../../lib/format.js';
import { hash, noise } from '../../lib/math.js';
import { makeWaterfall } from '../../render/waterfall.js';
import { state } from '../../state.js';
import {
  BEACH,
  DIRT,
  GRID,
  ROAD,
  ROCK,
  SQRT_HALF,
  WATER,
  cellIndex,
  groundLevel,
  nearestQuarter,
  terrain,
} from '../layout.js';
import { PALETTE } from '../palette.js';
import { roadColor } from '../road-color.js';
import { undersideDepth } from '../underside.js';

// Ground, water, rock, roots and bridges
export function buildGround(build) {
  let openCells = 0;
  let landCells = 0;

  build.dayMonths = state.days.map((d) => parseDate(d.date).getMonth());
  const waterfallLip = [];

  state.islandBounds = [];
  const addBound = (x, y, z) => state.islandBounds.push(x, y, z);

  for (const [x, z] of build.cells) {
    const cell = cellIndex(x, z);

    if (!build.isLand(cell)) {
      continue;
    }
    landCells++;
    const own = state.cellRefs[cell]?.day;

    build.dataTag =
      10 * ((own !== undefined ? state.days[own].q : nearestQuarter(x, z)) + 1) +
      (own !== undefined ? state.days[own].bin + 1 + 100 * (build.dayMonths[own] + 1) : 0);
    const t = build.landTime[cell];
    const h = build.heights[cell];
    const k = build.kinds[cell];
    const cx = x + 0.5;
    const cz = z + 0.5;
    const u = ((x + z) * SQRT_HALF) / terrain.k;

    state.topHeight[cell] = h;

    if (k === ROCK) {
      build.dataTag += 100 * (state.cellRefs[cell].month + 1);
    }
    build.dataTag += 2000;
    const landTag = build.dataTag;

    if (build.shoreDistance[cell] < 1.5 && hash(x, z, 71) < 0.3) {
      addBound(cx, h, cz);
    }
    if (h > 9 && hash(x, z, 72) < 0.3) {
      addBound(cx, h, cz);
    }
    let hi = 0;

    for (const [a, c] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1],
    ]) {
      const j = cellIndex(x + a, z + c);

      if (build.land[j] && build.heights[j] > h) {
        hi++;
      }
    }

    const wall =
      build.occupied[cell] !== 2 &&
      [GRID, -GRID, 1, -1, GRID + 1, GRID - 1, 1 - GRID, -1 - GRID].some(
        (o) => build.occupied[cell + o] === 2,
      )
        ? 0.84
        : 1;
    const ao = (1 - hi * 0.075) * wall;
    const dep = undersideDepth(x, z, build.shoreDistance[cell]);

    if (dep > 12 && hash(x, z, 73) < 0.1) {
      addBound(cx, h - dep, cz);
    }

    // An unfinished year ends at edges that are not the coast, and the camera has to fit those too
    if (
      !build.yearComplete &&
      [GRID, -GRID, 1, -1].some((o) => build.land[cell + o] && !build.isLand(cell + o))
    ) {
      addBound(cx, h + 5, cz); // room for a small house
      addBound(cx, h - dep, cz);
    }

    if (k === WATER) {
      build.addBox(cx, h - 0.4, cz, 1, 0.8, 1, PALETTE.water, t, 2);
      build.addBox(cx, h - 1.4 - dep, cz, 1, dep + 1, 1, PALETTE.stone, t, 5);
      state.cellRefs[cell] ??= {
        text: ['River', 'Scenery. It rises under the peaks and leaves over the edge.'],
      };

      // The river leaves as a waterfall
      for (const [a, c] of [
        [1, 0],
        [0, 1],
      ]) {
        if (!build.land[cellIndex(x + a, z + c)] && u > 30) {
          build.addBox(cx + a * 0.5, h - 0.2, cz + c * 0.5, 1, 0.5, 1, '#e4f1f1', t + 0.5, 2.3);
          waterfallLip.push([cx + a * 0.5, cz + c * 0.5, h, t]);
        }
      }

      build.dataTag = landTag - 2000;

      if (build.homes && terrain.bridge.has(cell)) {
        const y = Math.round(groundLevel(u)) + 0.1;
        const bs = state.townStages[nearestQuarter(x, z)] > 4;

        build.addBox(
          cx,
          y,
          cz,
          1.02,
          0.3,
          1.02,
          bs ? '#b5b2a8' : (x + z) % 2 ? PALETTE.wood : '#8a6a4a',
          t + 1,
        );
        state.topHeight[cell] = y + 0.3;

        for (const [a, c] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          if (
            !terrain.bridge.has(cellIndex(x + a, z + c)) &&
            build.kinds[cellIndex(x + a, z + c)] === WATER
          ) {
            build.addBox(
              cx + a * 0.45,
              y + 0.3,
              cz + c * 0.45,
              a ? 0.14 : 1,
              0.8,
              c ? 0.14 : 1,
              bs ? '#9a988f' : PALETTE.earth,
              t + 1,
            );
          }
        }
      }

      continue;
    }

    const rock = k === ROCK;
    const up = rock ? state.cellRefs[cell].rise : 0;
    const foot = rock && up < 4.5 + noise(x * 0.2, z * 0.2, 21) * 3;
    const q = nearestQuarter(x, z);
    const col = rock
      ? foot
        ? up < 2.5
          ? PALETTE.grass[1]
          : '#5f8053'
        : up > 11 + hash(state.cellRefs[cell].month, 95) * 6 + noise(x * 0.25, z * 0.25, 22) * 3.5
          ? PALETTE.snow
          : up > 8 && hash(x, z, 2) < 0.12
            ? '#7f8f6a'
            : ['#8d9192', '#9a9a93', '#80878b'][
                Math.floor((h + noise(x * 0.1, z * 0.1, 23) * 3 + 30) / 3) % 3
              ]
      : k === ROAD
        ? roadColor(x, z, q)
        : k === BEACH
          ? '#cfbf98'
          : state.cellRefs[cell]?.goal && state.unlocked[state.cellRefs[cell].goal] !== undefined
            ? state.cellRefs[cell].garden
              ? state.cellRefs[cell].goal === 'gold'
                ? '#86a765'
                : '#7f9b62'
              : '#a9a48f'
            : k === DIRT &&
                state.townStages[q] > 3 &&
                [GRID, -GRID, 1, -1].some((o) => build.kinds[cell + o] === ROAD)
              ? '#b9b19f'
              : PALETTE.grass[Math.floor((noise(x * 0.09, z * 0.09, 15) * 0.5 + 0.5) * 2.99)];
    const sk = build.groundSkin(cell, x, z, q);

    if (rock) {
      build.dataTag = landTag - 2000;
    }
    build.addBox(
      cx,
      h - 1,
      cz,
      1,
      1,
      1,
      sk ? sk[0] : col,
      rock ? build.mountainTime.get(cell) : t,
      sk ? sk[1] : (rock && !foot) || (!rock && k !== DIRT) ? 0 : 1,
      ao,
    );

    if (foot && noise(x * 0.15, z * 0.15, 27) > -0.1 && hash(x, z, 24) < 0.2) {
      const f = PALETTE.forest[Math.floor(hash(x, z, 26) * 3)];
      const q = 0.8 + hash(x, z, 25) * 1.1;

      build.addBox(cx, h, cz, 1, q, 1, f, build.mountainTime.get(cell) + 1, 0.3);
      build.addBox(cx, h + q, cz, 0.6, 0.7, 0.6, f, build.mountainTime.get(cell) + 1, 0.3);
    }

    if (rock) {
      const g = terrain.hgt[cell];

      build.addBox(
        cx,
        g,
        cz,
        1,
        Math.max(0.2, h - 1 - g),
        1,
        PALETTE.stone,
        build.mountainTime.get(cell),
        0,
        ao,
      );
      build.dataTag = landTag;
      build.addBox(cx, g - 1, cz, 1, 1, 1, PALETTE.grass[1], t, 1);
    } // meadow first, the ridge rises from it when its month ends

    build.dataTag = landTag;
    const by = (rock ? terrain.hgt[cell] : h) - 1;

    if (
      dep > 9 &&
      build.shoreDistance[cell] > 2 &&
      build.shoreDistance[cell] < 9 &&
      noise(x * 0.17, z * 0.17, 44) > 0.42
    ) {
      build.addBox(cx, by - 4, cz, 1, 4, 1, PALETTE.stone, t, 5);
      build.addBox(cx, by - dep, cz, 1, dep - 8, 1, PALETTE.stone, t, 5);
    } // hollows
    else {
      build.addBox(cx, by - dep, cz, 1, dep, 1, PALETTE.stone, t, 5);
    }

    if (
      build.shoreDistance[cell] > 1.2 &&
      build.shoreDistance[cell] < 6 &&
      noise(x * 0.2, z * 0.2, 47) > 0.52 &&
      hash(x, z, 45) < 0.6
    ) {
      const l = 1 + hash(x, z, 46) * 2.2;

      build.addBox(cx, by - dep - l, cz, 0.42, l, 0.42, '#6f5a42', t + 1);
      build.addBox(cx + 0.2, by - dep - l - 1.3, cz - 0.1, 0.24, 1.5, 0.24, '#7d684d', t + 1);

      if (hash(x, z, 48) < 0.5) {
        build.addBox(
          cx - 0.35,
          by - dep - l * 0.6,
          cz + 0.3,
          0.26,
          l * 0.6,
          0.26,
          '#7d684d',
          t + 1,
        );
      }
    } // roots

    if (!state.cellRefs[cell]) {
      state.cellRefs[cell] = {
        text:
          k === ROAD
            ? ['Road', 'Scenery. Its surface follows the age of the nearest town.']
            : k === BEACH
              ? ['Lake shore', 'Scenery. It is not linked to any day.']
              : ['Open meadow', 'Scenery. It is not linked to any day.'],
      };
    }

    const free = k !== ROCK && build.occupied[cell] !== 2 && !state.cellRefs[cell].goal;

    if (
      free ||
      (state.cellRefs[cell].day !== undefined && !state.days[state.cellRefs[cell].day].n)
    ) {
      openCells++;
    }

    if (k === DIRT && free && hash(x, z, 30) < 0.045) {
      build.addBox(
        cx,
        h,
        cz,
        0.3,
        0.35,
        0.3,
        ['#e9e2c8', '#d9b34c', '#c98a78'][Math.floor(hash(x, z, 31) * 3)],
        t + 0.5,
      );
    }

    // Vines over the rim
    if (
      k === DIRT &&
      build.shoreDistance[cell] < 1.5 &&
      noise(x * 0.13, z * 0.13, 33) > 0.3 &&
      hash(x, z, 33) < 0.6
    ) {
      for (const [a, c] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ]) {
        if (!build.land[cellIndex(x + a, z + c)]) {
          const l = 1 + hash(x, z, 34) * 2.4;

          build.addBox(
            cx + a * 0.56,
            h - l,
            cz + c * 0.56,
            a ? 0.14 : 0.7,
            l,
            c ? 0.14 : 0.7,
            PALETTE.forest[Math.floor(hash(x, z, 35) * 3)],
            t + 1,
          );
          break;
        }
      }
    }
  }

  state.openShare = openCells / landCells;
  makeWaterfall(waterfallLip);
  state.groundHeight = state.topHeight.slice();
  state.softGround = new Uint8Array(GRID * GRID);

  for (const [x, z] of build.cells) {
    const cell = cellIndex(x, z);

    if (build.isLand(cell) && build.kinds[cell] === DIRT && !build.doorPaths.has(cell)) {
      state.softGround[cell] = 1;
    } else if (build.kinds[cell] === ROAD) {
      state.softGround[cell] = 2;
    }
  }

  // Lamps, squares and gardens
}
