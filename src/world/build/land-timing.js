import { state } from '../../state.js';
import { DIRT, GRID, LANDMARK_SPOTS, ROAD, cellIndex, spreadDistance, terrain } from '../layout.js';

// Street lamps, and the day each piece of ground appears
export function timeTheLand(build) {
  build.lamps = [];

  for (const [x, z] of build.cells) {
    const cell = cellIndex(x, z);

    if (
      build.kinds[cell] !== DIRT ||
      build.occupied[cell] ||
      build.homeDistance[cell] > 9 ||
      ![GRID, -GRID, 1, -1].some((o) => build.kinds[cell + o] === ROAD)
    ) {
      continue;
    }

    if (build.lamps.every((l) => (l[0] - x) ** 2 + (l[1] - z) ** 2 > 58)) {
      build.lamps.push([x, z]);
      build.occupied[cell] = 3;
    }
  }

  const firstDay = state.unlocked.founder;

  if (firstDay !== undefined) {
    build.landTime[cellIndex(LANDMARK_SPOTS.founder[0], LANDMARK_SPOTS.founder[1])] = firstDay - 1;
  }

  if (!state.days.at(-1).sum) {
    for (const [x, z] of build.cells) {
      build.landTime[cellIndex(x, z)] = 0;
    }
  } // an empty year still has its island
  spreadDistance(build.landTime, build.cells, 2.4);

  for (const [x, z] of build.cells) {
    const cell = cellIndex(x, z);

    if (build.mountainTime.has(cell)) {
      if (build.monthDone(state.cellRefs[cell].month)) {
        build.mountainTime.set(
          cell,
          Math.min(
            build.dayCount - 1,
            Math.max(build.mountainTime.get(cell), build.landTime[cell] + 1),
          ),
        );
      } else {
        build.mountainTime.delete(cell);
        build.kinds[cell] = DIRT;
        build.heights[cell] = terrain.hgt[cell];
        build.occupied[cell] = 0;
        state.cellRefs[cell] = undefined;
      }
    }

    if (build.yearComplete) {
      build.landTime[cell] = Math.min(build.landTime[cell], build.dayCount - 1);
    } else if (build.landTime[cell] > Math.max(build.dayCount + 4, 30)) {
      // the first weeks of January already get one solid piece of land
      build.landTime[cell] = 1e5;
    } else {
      build.landTime[cell] = Math.min(build.landTime[cell], build.dayCount - 1);
    }
  }

  // Ground
}
