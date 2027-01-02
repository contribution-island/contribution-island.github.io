import { hash, noise } from '../../lib/math.js';
import { state } from '../../state.js';
import { DIRT, GRID, QUARTERS, cellIndex, terrain } from '../layout.js';

// Fresh arrays and helpers for one island
export function startBuild() {
  const build = {};

  build.land = terrain.land;
  build.cells = terrain.cells;
  build.shoreDistance = terrain.dc;
  build.kinds = terrain.kind.slice();
  build.heights = terrain.hgt.slice();
  build.dayCount = state.days.length;
  build.yearComplete = build.dayCount >= 360;
  build.dataTag = 0;
  build.boxes = [];
  build.addBox = (x, y, z, w, h, d, c, t, k = 0, a = 0) =>
    build.boxes.push([x, y, z, w, h, d, c, t, k, a, build.dataTag]);
  state.particleSources = [];
  state.lightSources = [];
  state.windowPanes = [];
  QUARTERS.forEach((quarter, quarterIndex) => {
    const o = state.days.filter((d) => d.q === quarterIndex);

    state.townStages[quarterIndex] = o.length ? o[o.length >> 1].stage : state.days.at(-1).stage;
  });
  build.lightPool = (x, y, z, s, t, c = '#ffb765', a = 0.6) =>
    state.lightSources.push([x, y + 0.07, z, s, t, c, a, 0]);
  build.lightHalo = (x, y, z, s, t, c = '#ffd59a', a = 0.7) =>
    state.lightSources.push([x, y, z, s, t, c, a, 1]);
  state.topHeight = new Float32Array(GRID * GRID).fill(-99);
  state.cellRefs = new Array(GRID * GRID);
  state.sites = [];
  build.occupied = new Uint8Array(GRID * GRID);
  build.landTime = new Float32Array(GRID * GRID).fill(1e5);
  build.mountainTime = new Map();
  build.doorPaths = new Set();

  // Months shape the ridge: one connected range, each month beside its season's town
  build.groundSkin = (i, x, z, q) => {
    if (build.doorPaths.has(i)) {
      return [
        state.townStages[q] < 2 ? '#ad946e' : state.townStages[q] < 4 ? '#a59c8c' : '#a9a497',
        0,
      ];
    }

    const o = state.cellRefs[i]?.day;

    if (o !== undefined && state.days[o].bin > 1) {
      const e = hash(o, 16);

      return state.townStages[q] === 4 && e < 0.45
        ? [(x + z) % 2 ? '#9f9482' : '#a79c8a', 0]
        : state.townStages[q] > 4 && e < 0.3
          ? ['#b3ada0', 0]
          : ['#6f9c55', 1];
    }

    if (state.cellRefs[i]?.goal === 'tower') {
      return [(x + z) % 2 ? '#c3bcab' : '#b7b09f', 0];
    }
    if (state.cellRefs[i]?.park) {
      return ['#6a9a50', 1];
    }

    if (
      build.kinds[i] === DIRT &&
      build.shoreDistance[i] < 2.3 &&
      noise(x * 0.22, z * 0.22, 57) > 0.12
    ) {
      return [noise(x * 0.5, z * 0.5, 58) > 0 ? '#8b8a6c' : '#7f8f5e', 1];
    }
  };

  build.levelPlot = (x0, z0, w, h) => {
    for (let x = x0; x < x0 + w; x++) {
      for (let z = z0; z < z0 + w; z++) {
        build.heights[cellIndex(x, z)] = h;
      }
    }
  };

  build.isLand = (i) => build.land[i] && build.landTime[i] < 1e5;
  return build;
}
