import { hash } from '../../lib/math.js';
import { state } from '../../state.js';
import { DIRT, GRID, ROAD, cellIndex, nearestQuarter, spreadDistance, terrain } from '../layout.js';

// Show a street only where somebody lives
export function layStreets(build) {
  build.homeDistance = new Float32Array(GRID * GRID).fill(1e5);
  const lanes = terrain.lane;

  build.homes = state.sites.filter((site) => site?.home).length;
  build.homesPerTown = [0, 0, 0, 0];
  state.sites.forEach((site, dayIndex) => {
    if (site?.home) {
      build.homeDistance[cellIndex(Math.floor(site.x), Math.floor(site.z))] = 0;
      build.homesPerTown[state.days[dayIndex].q]++;
    }
  });
  spreadDistance(build.homeDistance, build.cells, 1);

  for (const [x, z] of build.cells) {
    const cell = cellIndex(x, z);

    if (build.kinds[cell] !== ROAD) {
      continue;
    }
    const l = lanes[cell];
    const q = nearestQuarter(x, z);

    if (
      !build.homes ||
      (l === 1 && build.homeDistance[cell] > 5) ||
      (l === 2 && build.homeDistance[cell] > 8) ||
      (l === 3 && !build.homesPerTown[q]) ||
      (!l && state.townStages[q] < 2 && build.homeDistance[cell] > 7 && hash(x, z, 56) < 0.4)
    ) {
      build.kinds[cell] = DIRT;
    }
  }

  build.civicPlots = terrain.civic.map((c, n) =>
    c && !c.bad
      ? {
          ...c,
          tower: state.unlocked.tower !== undefined && state.days[state.unlocked.tower].q === n,
        }
      : null,
  );
  build.towerPlot = build.civicPlots.find((plot) => plot?.tower);

  if (!build.towerPlot && state.unlocked.tower !== undefined) {
    build.towerPlot = build.civicPlots.find((plot) => plot);
    if (build.towerPlot) {
      build.towerPlot.tower = true;
    }
  }

  build.civicPlots.forEach((plot, quarterIndex) =>
    plot?.c.forEach((i) => {
      if (plot.tower) {
        state.cellRefs[i] = {
          goal: 'tower',
        };
      } else if (build.homesPerTown[quarterIndex] > 3) {
        state.cellRefs[i] = {
          text: ['Park', 'Scenery. A green square kept free of buildings.'],
          park: 1,
        };
      }
    }),
  );
  // Street lamps, spaced along the roads
}
