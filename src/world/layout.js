/* ---------- geography: decided before any data is placed ----------
   u runs down the default view, v runs to its right. The year goes clockwise from the top. */
export const GRID = 250;

export const ORIGIN = 125;

export const SQRT_HALF = Math.SQRT1_2;

export const cellIndex = (x, z) => (x + ORIGIN) * GRID + z + ORIGIN;

export const QUARTERS = [
  {
    x: 3,
    z: -52,
    name: 'January to March',
  },
  {
    x: 52,
    z: -2,
    name: 'April to June',
  },
  {
    x: 2,
    z: 52,
    name: 'July to September',
  },
  {
    x: -52,
    z: 3,
    name: 'October to December',
  },
];

QUARTERS.forEach((quarter) => {
  quarter.bx = quarter.x;
  quarter.bz = quarter.z;
});
// Every town has a fixed plan: winding lanes, factory rows, city blocks, or rings around a plaza

// Every town has a fixed plan: winding lanes, factory rows, city blocks, or rings around a plaza
export const CIVIC_OFFSETS = [
  [-13, 5],
  [5, 5],
  [5, 5],
  [5, 5],
];

export const LANDMARK_BASE_SPOTS = {
  castle: [9, -15, 7],
  gold: [-16, 9, 4],
  founder: [-5, -8, 2],
  palace: [-20, -12, 6],
};

export const LANDMARK_SPOTS = {};

export const DIRT = 1;

export const WATER = 2;

export const ROAD = 3;

export const ROCK = 4;

export const BEACH = 5;

export const riverCentre = (u) => 6 * Math.sin(u * 0.085 + 0.6) + 2.5 * Math.sin(u * 0.19);

export const riverWidth = (u) =>
  u > 10 && u < 32 ? 2.2 + 6.2 * Math.sin(((u - 10) / 22) * Math.PI) : 1.7 + Math.max(0, u) * 0.012;

export const groundLevel = (u) => 3.6 - u * 0.03;

export const terrain = {};

// Two-pass distance spread across land
export function spreadDistance(a, cells, cost) {
  for (let p = 0; p < 3; p++) {
    for (const [x, z] of cells) {
      const cell = cellIndex(x, z);

      a[cell] = Math.min(
        a[cell],
        a[cell - GRID] + cost,
        a[cell - 1] + cost,
        a[cell - GRID - 1] + cost * 1.4,
        a[cell - GRID + 1] + cost * 1.4,
      );
    }

    for (let k = cells.length - 1; k >= 0; k--) {
      const [x, z] = cells[k];
      const cell = cellIndex(x, z);

      a[cell] = Math.min(
        a[cell],
        a[cell + GRID] + cost,
        a[cell + 1] + cost,
        a[cell + GRID + 1] + cost * 1.4,
        a[cell + GRID - 1] + cost * 1.4,
      );
    }
  }
}

export const nearestQuarter = (x, z) => {
  let b = 0;
  let d = 1e9;

  QUARTERS.forEach((quarter, quarterIndex) => {
    const e = (x - quarter.x) ** 2 + (z - quarter.z) ** 2;

    if (e < d) {
      d = e;
      b = quarterIndex;
    }
  });
  return b;
};
