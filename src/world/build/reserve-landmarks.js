import { state } from '../../state.js';
import {
  DIRT,
  LANDMARK_SPOTS,
  ROAD,
  ROCK,
  SQRT_HALF,
  WATER,
  cellIndex,
  groundLevel,
  terrain,
} from '../layout.js';

// Landmarks keep the prominent ground around the centre
export function reserveLandmarks(build) {
  // Landmarks keep the prominent ground around the centre
  for (const k in LANDMARK_SPOTS) {
    const [x, z, r] = LANDMARK_SPOTS[k];
    const h =
      Math.round(groundLevel(((x + z) * SQRT_HALF) / terrain.k)) +
      (k === 'castle'
        ? state.unlocked.castle !== undefined
          ? 6
          : 2
        : k === 'gold' || k === 'palace'
          ? 2
          : 1);

    for (let a = -r - 6; a <= r + 6; a++) {
      for (let c = -r - 6; c <= r + 6; c++) {
        const cell = cellIndex(x + a, z + c);
        const e = Math.max(Math.abs(a), Math.abs(c)) - r;

        if (!build.land[cell] || build.kinds[cell] === WATER || build.kinds[cell] === ROCK) {
          continue;
        }

        if (e <= 0) {
          if (build.kinds[cell] === ROAD) {
            build.kinds[cell] = DIRT;
          }
          build.heights[cell] = h;
          build.occupied[cell] = 1;
          state.cellRefs[cell] = {
            goal: k,
          };
        } else if (
          !state.cellRefs[cell]?.goal ||
          (state.cellRefs[cell].garden && state.cellRefs[cell].goal === k)
        ) {
          build.heights[cell] = Math.max(
            build.heights[cell],
            h - Math.ceil(e * (k === 'castle' ? 1 : 0.9)),
          );

          if (
            build.kinds[cell] !== ROAD &&
            ((k === 'castle' && e < 4) || (k === 'gold' && e < 5) || (k === 'palace' && e < 2))
          ) {
            build.occupied[cell] = 1;
            state.cellRefs[cell] = {
              goal: k,
              garden: 1,
            };
          }
        }
      }
    }
  }
  // Each quarter has a town around its square and a share of a forest
}
