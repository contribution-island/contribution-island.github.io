import { lerp, noise, smoothstep } from '../lib/math.js';
import {
  BEACH,
  CIVIC_OFFSETS,
  DIRT,
  GRID,
  LANDMARK_BASE_SPOTS,
  LANDMARK_SPOTS,
  QUARTERS,
  ROAD,
  SQRT_HALF,
  WATER,
  cellIndex,
  groundLevel,
  riverCentre,
  riverWidth,
  spreadDistance,
  terrain,
} from './layout.js';

export function geography(k) {
  terrain.k = k;
  QUARTERS.forEach((quarter) => {
    quarter.x = Math.round(quarter.bx * k);
    quarter.z = Math.round(quarter.bz * k);
  });
  const ks = Math.max(k, 0.86);

  for (const n in LANDMARK_BASE_SPOTS) {
    const [a, b, c] = LANDMARK_BASE_SPOTS[n];

    LANDMARK_SPOTS[n] = [Math.round(a * ks), Math.round(b * ks), c];
  }

  const land = new Uint8Array(GRID * GRID);
  const kind = new Uint8Array(GRID * GRID);
  const hgt = new Float32Array(GRID * GRID);
  const dc = new Float32Array(GRID * GRID);
  const cells = [];
  const balls = [
    ...QUARTERS.map((quarter) => [quarter.bx, quarter.bz, 31]),
    [0, 0, 29],
    ...[-36, -12, 12, 36].map((v) => [
      SQRT_HALF * (-55 + v * v * 0.005 + v),
      SQRT_HALF * (-55 + v * v * 0.005 - v),
      18,
    ]),
    [41, -41, 21],
    [-41, 41, 21],
  ];

  for (let x = -112; x < 112; x++) {
    for (let z = -112; z < 112; z++) {
      let f = 0;

      for (const [a, b, r] of balls) {
        f += Math.exp(-((x / k - a) ** 2 + (z / k - b) ** 2) / (r * r));
      }

      f +=
        noise(x * 0.06, z * 0.06, 1) * 0.2 +
        noise(x * 0.15, z * 0.15, 2) * 0.11 +
        noise(x * 0.4, z * 0.4, 3) * 0.04;
      if (f > 0.43) {
        land[cellIndex(x, z)] = 1;
      }
    }
  }

  // keep only the piece joined to the centre
  const seen = new Uint8Array(GRID * GRID);
  const st = [[0, 0]];

  seen[cellIndex(0, 0)] = 1;

  while (st.length) {
    const [x, z] = st.pop();

    cells.push([x, z]);

    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const cell = cellIndex(x + a, z + b);

      if (land[cell] && !seen[cell]) {
        seen[cell] = 1;
        st.push([x + a, z + b]);
      }
    }
  }

  cells.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [x, z] of cells) {
    dc[cellIndex(x, z)] = 99;
  }
  spreadDistance(dc, cells, 1);

  for (const [x, z] of cells) {
    const cell = cellIndex(x, z);
    const u = ((x + z) * SQRT_HALF) / k;
    const v = ((x - z) * SQRT_HALF) / k;
    const rd = (Math.abs(v - riverCentre(u)) - riverWidth(u)) * k;
    let w = smoothstep(0, 9, rd);

    for (const q of QUARTERS) {
      w *= 1 - smoothstep(36, 24, Math.hypot(x - q.x, z - q.z) / k);
    }
    const h =
      groundLevel(u + noise(x * 0.1, z * 0.1, 60) * 11 + noise(x * 0.3, z * 0.3, 61) * 4) +
      w * (noise(x * 0.07, z * 0.07, 5) * 2 + noise(x * 0.17, z * 0.17, 6) * 0.9 + 0.5);

    hgt[cell] = Math.round(h);
    kind[cell] = DIRT;

    if (rd < 0 && u > -44) {
      kind[cell] = WATER;
      hgt[cell] = Math.round(groundLevel(u) - 0.6) - 1;
    } else if (rd < 1.3 && u > 8 && u < 34) {
      kind[cell] = BEACH;
      hgt[cell] = Math.round(groundLevel(u) - 0.6);
    }
  }

  const road = (a, b, bend) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);

    for (let e = 0; e <= n; e++) {
      const t = e / n;
      const o = Math.sin(t * Math.PI) * bend;
      const px = lerp(a[0], b[0], t) - ((b[1] - a[1]) / L) * o;
      const pz = lerp(a[1], b[1], t) + ((b[0] - a[0]) / L) * o;

      for (let x = Math.floor(px - 1); x <= px; x++) {
        for (let z = Math.floor(pz - 1); z <= pz; z++) {
          const cell = cellIndex(x, z);

          if (kind[cell] === DIRT || kind[cell] === BEACH) {
            kind[cell] = ROAD;
          } else if (kind[cell] === WATER) {
            terrain.bridge.add(cell);
          }
        }
      }
    }
  };

  terrain.bridge = new Set();
  const P = (q) => [q.x, q.z];
  const HUB = [8 * ks, -6 * ks];
  const HUB2 = [-9 * ks, 7 * ks];

  road(P(QUARTERS[0]), HUB, 3);
  road(HUB, P(QUARTERS[1]), -4);
  road(P(QUARTERS[0]), P(QUARTERS[1]), -11);
  road(P(QUARTERS[1]), P(QUARTERS[2]), -5);
  road(P(QUARTERS[2]), P(QUARTERS[3]), -11);
  road(P(QUARTERS[3]), HUB2, -4);
  road(HUB2, HUB, 0);

  const lane = new Uint8Array(GRID * GRID);
  const street = (x, z, v) => {
    const cell = cellIndex(Math.floor(x), Math.floor(z));

    if (kind[cell] === DIRT) {
      kind[cell] = ROAD;
      lane[cell] = v;
    }
  };

  for (const q of QUARTERS) {
    for (let e = -19; e <= 19; e++) {
      for (const o of [-1, 0]) {
        street(q.x + e, q.z + o, 2);
        street(q.x + o, q.z + e, 2);
      }
    }
  }

  QUARTERS.forEach((quarter, quarterIndex) => {
    if (quarterIndex === 0) {
      for (let a = 0; a < 6.284; a += 0.012) {
        const r = 12.5 + 2 * Math.sin(3 * a + 1);
        const R = 24 + 2.6 * Math.sin(2 * a + 0.5) + Math.sin(5 * a);

        street(quarter.x + Math.cos(a) * r, quarter.z + Math.sin(a) * r, 1);
        street(quarter.x + Math.cos(a) * R, quarter.z + Math.sin(a) * R, 1);
      }
    }

    if (quarterIndex === 1) {
      for (const o of [-25, -13, 12, 24]) {
        for (let e = -28; e <= 28; e++) {
          street(quarter.x + e, quarter.z + o, 1);
        }
      }
    }

    if (quarterIndex === 2) {
      for (const o of [-25, -13, 12, 24]) {
        for (let e = -25; e <= 24; e++) {
          street(quarter.x + e, quarter.z + o, 1);
          street(quarter.x + o, quarter.z + e, 1);
        }
      }
    }

    if (quarterIndex === 3) {
      for (let a = 0; a < 6.284; a += 0.01) {
        for (const r of [13, 14, 26]) {
          street(quarter.x + Math.cos(a) * r, quarter.z + Math.sin(a) * r, 1);
        }
      }

      for (let e = 14; e < 26; e++) {
        for (const [a, b] of [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ]) {
          street(quarter.x + a * e * 0.72, quarter.z + b * e * 0.72, 1);
        }
      }
    }

    for (let a = -4; a < 4; a++) {
      for (let c = -4; c < 4; c++) {
        const cell = cellIndex(quarter.x + a, quarter.z + c);

        if (kind[cell] === DIRT || kind[cell] === ROAD) {
          kind[cell] = ROAD;
          lane[cell] = 3;
        }

        if (seen[cell]) {
          hgt[cell] = hgt[cellIndex(quarter.x, quarter.z)];
        }
      }
    } // square
  });
  // One civic plot beside each square: a park, or the setting for the tallest tower
  terrain.civic = QUARTERS.map((quarter, quarterIndex) => {
    const x = quarter.x + CIVIC_OFFSETS[quarterIndex][0];
    const z = quarter.z + CIVIC_OFFSETS[quarterIndex][1];
    const c = [];

    for (let a = 0; a < 9; a++) {
      for (let b = 0; b < 9; b++) {
        const cell = cellIndex(x + a, z + b);

        if (!seen[cell] || kind[cell] === WATER || dc[cell] < 2) {
          return null;
        }
        c.push(cell);
      }
    }

    const h = hgt[cellIndex(x + 4, z + 4)];

    for (const i of c) {
      kind[i] = DIRT;
      lane[i] = 0;
      hgt[i] = h;
    }

    return {
      x,
      z,
      c,
      h,
    };
  });
  terrain.lane = lane;
  Object.assign(terrain, {
    land: seen,
    kind,
    hgt,
    dc,
    cells,
  });
}
