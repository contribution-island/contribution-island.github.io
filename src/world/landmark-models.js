import { hash } from '../lib/math.js';
import { PALETTE } from './palette.js';

export const LANDMARK_MODELS = {
  castle(b) {
    const S = '#b5b0a4';
    const D = '#918e87';
    const roof = PALETTE.blue;

    b(0, 0, 0, 13, 0.4, 13, '#a39c8e');

    for (const s of [-1, 1]) {
      b(s * 7.2, 0, 7.2, 0.8, 1.6, 0.8, PALETTE.forest[0], 0.3);
      b(s * 7.2, 0, -7.2, 0.8, 1.6, 0.8, PALETTE.forest[0], 0.3);
    }

    for (const s of [-1, 1]) {
      b(s * 4.6, 0.4, 0, 1, 3.6, 9, S, 0.45);
      b(0, 0.4, s * 4.6, 9, 3.6, 1, S, 0.45);

      for (let i = -3; i <= 3; i += 1.5) {
        b(s * 4.6, 4, i, 1.1, 0.7, 0.7, D, 0.45);
        b(i, 4, s * 4.6, 0.7, 0.7, 1.1, D, 0.45);
      }

      for (const z of [-1, 1]) {
        b(s * 4.6, 0.4, z * 4.6, 2.4, 6, 2.4, D, 0.45);
        b(s * 4.6, 6.4, z * 4.6, 2.9, 0.7, 2.9, S, 0.45);
        [2.4, 1.6, 0.8].forEach((w, i) => b(s * 4.6, 7.1 + i * 1.1, z * 4.6, w, 1.1, w, roof));
      }
    }

    b(0, 0.4, 4.7, 2.2, 2.6, 1.2, PALETTE.wood);
    b(4.7, 0.4, 0, 1.2, 2.6, 2.2, PALETTE.wood);
    b(0, 0.4, 0, 5, 9, 5, S, 0.45);
    b(0, 9.4, 0, 5.8, 0.9, 5.8, D, 0.45);

    for (const x of [-2.4, 0, 2.4]) {
      for (const z of [-2.4, 0, 2.4]) {
        if (x || z) {
          b(x, 10.3, z, 0.9, 0.8, 0.9, D, 0.45);
        }
      }
    }

    b(0, 10.3, 0, 3, 3.4, 3, S, 0.45);
    [3.6, 2.6, 1.6, 0.7].forEach((w, i) => b(0, 13.7 + i * 1.2, 0, w, 1.2, w, roof));
    b(0, 18.4, 0, 0.18, 3, 0.18, PALETTE.wood);
    b(0.95, 20, 0, 1.7, 1.2, 0.14, PALETTE.gold, 0.3);

    for (const y of [3, 6]) {
      for (const o of [-1.2, 1.2]) {
        b(o, y, 2.52, 0.7, 1.4, 0.1, PALETTE.lit, 3);
        b(2.52, y, o, 0.1, 1.4, 0.7, PALETTE.lit, 3);
      }
    }
  },
  gold(b, streak = 30) {
    const A = PALETTE.gold;
    const B = '#bf9838';
    const n = Math.round(3 + Math.min(365, streak) / 18);

    b(0, 0, 0, 8, 0.5, 8, PALETTE.pale);
    b(0, 0.5, 0, 6, 0.7, 6, PALETTE.ivory);

    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        b(x * 5.6, -0.6, z * 5.6, 1, 2.6, 1, PALETTE.forest[0], 0.3);
        b(x * 5.6, -0.6, z * 2.4, 0.9, 0.8, 2.6, PALETTE.forest[2], 0.3);
        b(x * 2.4, -0.6, z * 5.6, 2.6, 0.8, 0.9, PALETTE.forest[2], 0.3);
      }
    }

    b(0, 1.2, 0, 4, 0.9, 4, PALETTE.pale);

    for (let i = 0; i < n; i++) {
      const w = 2.4 - (i / n) * 1.1;

      b(0, 2.1 + i * 1.7, 0, w, 1.7, w, i % 2 ? B : A, 4);
    }

    b(0, 2.1 + n * 1.7, 0, 0.8, 1.1, 0.8, A, 4);
  },
  founder(b) {
    b(0, 0, 0, 4, 0.4, 4, PALETTE.pale);
    b(0, 0.4, 0, 1.6, 2.8, 1, PALETTE.stone);
    b(0, 3.2, 0, 1.1, 0.5, 0.8, PALETTE.stone);
    b(0, 1.6, 0.52, 0.9, 0.9, 0.06, PALETTE.gold, 4);
  },
  palace(b) {
    b(0, 0, 0, 12, 0.7, 10, PALETTE.pale);
    b(0, 0.7, 0, 9, 4, 6, '#efe7d4');
    b(0, 4.7, 0, 9.8, 0.6, 6.8, PALETTE.gold, 4);
    for (let x = -4; x <= 4; x += 2) {
      b(x, 0.7, 3.6, 0.6, 4, 0.6, '#fff8e6');
    }

    for (const x of [-4.4, 4.4]) {
      b(x, 0.7, 0, 2.6, 7, 2.6, '#efe7d4');
      [2.8, 2.2, 1.2].forEach((w, i) => b(x, 7.7 + i * 0.9, 0, w, 0.9, w, PALETTE.gold, 4));
    }

    b(0, 5.3, 0, 4.4, 3, 4.4, '#efe7d4');
    [4.8, 4.2, 3, 1.6].forEach((w, i) => b(0, 8.3 + i * 1.1, 0, w, 1.1, w, PALETTE.gold, 4));
    b(0, 12.7, 0, 0.3, 2.4, 0.3, PALETTE.gold, 4);
    for (const x of [-2.5, 0, 2.5]) {
      b(x, 1.4, 3.02, 0.8, 2, 0.1, PALETTE.lit, 3);
    }
  },
  light(b) {
    for (let x = -6; x <= 6; x++) {
      for (let z = -6; z <= 6; z++) {
        const r = Math.hypot(x, z) + hash(x, z, 5) * 1.3;

        if (r > 6.3) {
          continue;
        }
        const path = x === 0 && z < 0;

        b(
          x,
          -1,
          z,
          1,
          1,
          1,
          path ? PALETTE.earth : r > 5 ? '#cdbb92' : PALETTE.grass[0],
          path || r > 5 ? 0 : 1,
        );
        const d = 2 + Math.floor((6.8 - r) * 2 + hash(x, z, 8) * 2);

        b(x, -1 - d, z, 1, d, 1, PALETTE.dark, 5);
      }
    }

    b(0, 0, 1, 5, 0.8, 5, PALETTE.stone);
    [3.8, 3.5, 3.2, 2.9, 2.6].forEach((w, i) =>
      b(0, 0.8 + i * 2.2, 1, w, 2.2, w, i % 2 ? '#efe8d8' : PALETTE.terra),
    );
    b(0, 11.8, 1, 3.8, 0.5, 3.8, '#4a5258');
    b(0, 12.3, 1, 2, 2, 2, '#fff0b0', 3);

    for (const x of [-1.2, 1.2]) {
      for (const z of [-1.2, 1.2]) {
        b(x, 12.3, 1 + z, 0.3, 2, 0.3, '#4a5258');
      }
    }

    b(0, 14.3, 1, 3, 0.6, 3, PALETTE.terra);
    b(0, 14.9, 1, 1.8, 0.7, 1.8, PALETTE.terra);
    b(0, 0.8, -1.05, 1.1, 1.8, 0.2, PALETTE.wood);
  },
};
