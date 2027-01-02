import { PALETTE, ROOFS, WALLS } from './palette.js';

export function building(b, n, st, rnd, tallest, smoke, pool, halo) {
  const big = n >= 10;
  const tower = n >= 20;
  const wall = WALLS[st][Math.floor(rnd(1) * WALLS[st].length)];
  const roof = ROOFS[Math.floor(rnd(2) * (st === 3 ? 4 : 3))];
  const W = (big ? 3.2 : 2.3) + rnd(3) * (big ? 0.9 : 1);
  const D = (big ? 2.9 : 2.2) + rnd(4) * (big ? 1 : 1);
  const gap = 1.15 + rnd(5) * 0.8;
  const pane = 0.42 + rnd(6) * 0.32;
  const high = 0.55 + rnd(7) * 0.5;
  let h = tower
    ? 10 + Math.min(8, (n - 20) * 0.45)
    : big
      ? 4.2 + (n - 10) * 0.28
      : 2 + (n - 4) * 0.28;
  const win = (w, d, hh, y0 = 0.9, x = 0, z = 0) => {
    const A = w > 3 ? [-0.27, 0.27] : w > 2 ? [-0.24, 0.24] : [0];
    const B = d > 3 ? [-0.27, 0.27] : d > 2 ? [-0.24, 0.24] : [0];

    for (let y = y0; y + high < hh - 0.15; y += gap + high * 0.5) {
      for (const s of [-1, 1]) {
        for (const o of A) {
          b(x + o * w, y, z + s * (d / 2 + 0.02), pane, high, 0.06, PALETTE.lit, 3);
        }

        for (const o of B) {
          b(x + s * (w / 2 + 0.02), y, z + o * d, 0.06, high, pane, PALETTE.lit, 3);
        }
      }
    }
  };
  const door = (d, x = 0) => {
    b(x, 0, d / 2 + 0.04, 0.7, 1.15, 0.1, st > 4 ? '#4d585c' : '#5d432f');
    if (rnd(8) < 0.5) {
      b(x, 0, d / 2 + 0.35, 1.1, 0.2, 0.6, PALETTE.stone);
    }

    if (st > 2 && rnd(9) < 0.55) {
      b(x, 1.35, d / 2 + 0.35, 1.2, 0.12, 0.7, st > 4 ? '#e0ddd2' : roof);
    }

    if (rnd(10) < 0.6) {
      pool(x, 0, d / 2 + 0.9, 3.6, '#ffa64d', 0.5);
    }
  };
  const yard = () => {
    const s = rnd(20);

    if (s < 0.3) {
      for (let i = -2; i <= 2; i++) {
        (b(i * 0.95, 0, -2.2, 0.16, 0.6, 0.16, PALETTE.wood),
          i < 2 && b(i * 0.95 + 0.47, 0.35, -2.2, 0.95, 0.1, 0.1, PALETTE.wood));
      }
    } else if (s < 0.55) {
      b(-2.05, 0, 0.2, 0.6, 0.7, 2.4, PALETTE.forest[1], 0.3);
    } else if (s < 0.75) {
      b(2, 0, 1.6, 0.3, 0.8, 0.3, PALETTE.wood);
      b(2, 0.8, 1.6, 1, 1, 1, PALETTE.forest[2], 0.3);
    } else if (s < 0.88) {
      for (let i = 0; i < 4; i++) {
        b(-1.5 + i * 0.5, 0, 2.1, 0.32, 0.35, 0.32, ['#c98a78', '#d9b34c', '#e6dcc2'][i % 3]);
      }
    }
  };

  if (tallest) {
    // the landmark for the most productive day
    h = 9 + Math.min(28, n * 0.75);
    const late = st >= 5;
    const body = late ? '#b9c5c5' : '#aaa598';
    const seg = 5;

    b(0, 0, 0, 7.6, 0.45, 7.6, PALETTE.stone);
    b(0, 0.45, 0, 6.4, 1.5, 6.4, body);
    b(0, 1.95, 0, 6.8, 0.3, 6.8, late ? PALETTE.accent : PALETTE.gold, late ? 3.4 : 4);

    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        b(x * 3.3, 0.45, z * 3.3, 0.7, 3.4, 0.7, body);
        b(x * 3.3, 3.85, z * 3.3, 0.5, 0.5, 0.5, late ? PALETTE.accent : PALETTE.gold, 3.4);
        b(x * 4.05, 0, z * 1.5, 0.6, 0.7, 1.7, PALETTE.forest[1], 0.3);
      }
    }

    for (let i = 0; i < seg; i++) {
      const q = 5 - i * 0.62;
      const hh = (h - 1.5) / seg;
      const y = 2.2 + i * hh;

      b(0, y, 0, q, hh - 0.45, q, late && i % 2 ? PALETTE.blue : body);

      if (i < 4) {
        for (const x of [-1, 1]) {
          b(x * q * 0.5, y, 0, 0.35, hh - 0.45, q * 0.34, PALETTE.pale);
          b(0, y, x * q * 0.5, q * 0.34, hh - 0.45, 0.35, PALETTE.pale);
        }
      }

      b(
        0,
        y + hh - 0.45,
        0,
        q + 0.4,
        0.45,
        q + 0.4,
        late ? PALETTE.accent : PALETTE.gold,
        late ? 3.4 : 4,
      );
    }

    b(0, h + 0.7, 0, 1.2, 2, 1.2, body);
    b(0, h + 2.5, 0, 0.35, 4, 0.35, PALETTE.pale);
    b(0, h + 6.5, 0, 0.9, 0.9, 0.9, late ? PALETTE.accent : PALETTE.gold, late ? 3.4 : 4);
    win(5, 5, h * 0.36, 2.7);
    b(0, 0.45, 3.25, 1.6, 1.3, 0.1, '#4d585c');
    halo(0, h + 6.9, 0, 8, late ? '#7ce8d4' : '#ffd27a', 0.7);
    halo(0, h * 0.6, 0, 16, late ? '#58bfb0' : '#ffc46a', 0.25);
    pool(0, 0, 0, 14, '#ffc07a', 0.5);
    return h + 7;
  }

  if (tower) {
    const v = rnd(11);

    if (st < 4) {
      const w = 2.8 + rnd(3) * 0.6;

      b(0, 0, 0, w + 0.5, 1.6, w + 0.5, '#8b8880');
      b(0, 1.6, 0, w, h - 1.6, w, '#a5a092');
      b(0, h, 0, w + 0.7, 0.8, w + 0.7, '#8b8880');

      if (v < 0.55) {
        [1.05, 0.7, 0.35].forEach((q, i) => b(0, h + 0.8 + i, 0, w * q, 1, w * q, roof));
      } else {
        for (const x of [-1, 1]) {
          for (const z of [-1, 1]) {
            b(x * w * 0.45, h + 0.8, z * w * 0.45, 0.7, 0.8, 0.7, '#a5a092');
          }
        }
      }

      win(w, w, h, 2.4);
      door(w + 0.5);
      return h + 4;
    }

    if (st === 4) {
      b(0, 0, 0, 4, h * 0.5, 3.3, wall);
      win(4, 3.3, h * 0.5);
      b(1, 0, -1, 1.4, h + 2, 1.4, '#84503f');
      b(1, h + 2, -1, 1.7, 0.4, 1.7, PALETTE.dark);
      smoke(1, h + 2.6, -1);

      if (v < 0.5) {
        b(-1, 0, -1, 1.1, h * 0.85, 1.1, '#84503f');
        smoke(-1, h * 0.85, -1);
      }

      for (let i = -1; i <= 1; i++) {
        b(i * 1.25, h * 0.5, 0, 0.9, 0.6, 3.3, PALETTE.dark);
      }
      door(3.3);
      return h + 2.5;
    }

    const g =
      st === 6
        ? ['#8eabb5', '#a7b8b6', '#7f9aa8'][Math.floor(rnd(12) * 3)]
        : ['#547a9d', '#6c8797', '#7f8d92'][Math.floor(rnd(12) * 3)];
    const w = 2.8 + rnd(3) * 0.6;
    const d = 2.5 + rnd(4) * 0.9;

    b(0, 0, 0, 4, 1.3, 3.8, PALETTE.stone);

    if (v < 0.36) {
      b(0, 1.3, 0, w, h * 0.6, d, g);
      b(0, 1.3 + h * 0.6, 0, w * 0.74, h * 0.4 - 1.3, d * 0.74, wall);
      for (let y = 3; y < h * 0.6; y += 2) {
        b(0, y, 0, w + 0.16, 0.3, d + 0.16, wall);
      }
      win(w, d, h * 0.6, 2);
      win(w * 0.74, d * 0.74, h, h * 0.6 + 1.9);
    } else if (v < 0.68) {
      b(-0.75, 1.3, 0, w * 0.52, h - 1.3, d, g);
      b(0.95, 1.3, 0, w * 0.5, h * 0.72, d * 0.8, wall);
      b(0.1, h * 0.45, 0, 0.8, 0.6, 1.2, wall);
      win(w * 0.52, d, h, 2, -0.75);
      win(w * 0.5, d * 0.8, h * 0.72, 2, 0.95);
    } else {
      for (let i = 0, y = 1.3, k = Math.round(h / 3); i < k; i++, y += (h - 1.3) / k) {
        (b(
          ((i % 2) - 0.5) * 0.45,
          y,
          ((i % 3) - 1) * 0.22,
          w,
          (h - 1.3) / k - 0.25,
          d,
          i % 2 ? g : wall,
        ),
          b(0, y + (h - 1.3) / k - 0.25, 0, w * 0.8, 0.25, d * 0.8, PALETTE.dark));
      }

      win(w, d, h, 2);
    }

    if (st === 6) {
      b(0, h, 0, w * 0.4, 1.3, d * 0.4, wall);
      b(0, h + 1.3, 0, 0.16, 2, 0.16, PALETTE.pale);
      b(0, h + 3.2, 0, 0.32, 0.32, 0.32, '#d8f3ea', 3.4);
      halo(0, h + 3.4, 0, 2.6, '#c8f2e6', 0.6);
    } else {
      b(0.4, h, 0.3, 1.2, 0.8, 1.1, PALETTE.stone);
      b(-0.7, h, -0.5, 0.6, 0.5, 0.6, PALETTE.dark);
    }

    door(3.8);
    return h + 3.4;
  }

  const wing = rnd(13) < 0.45 ? (rnd(14) < 0.5 ? -1 : 1) : 0;
  const W1 = wing ? W * 0.72 : W;
  const ox = wing ? -wing * W * 0.14 : 0;

  b(ox, 0, 0, W1, h, D, wall);
  b(ox, 0, 0, W1 + 0.14, 0.35, D + 0.14, st < 2 ? PALETTE.stone : '#8b8880');
  win(W1, D, h, 0.9, ox);
  door(D, ox);
  yard();

  if (wing) {
    const hh = h * (0.45 + rnd(15) * 0.25);
    const w = W * 0.5;
    const x = wing * W * 0.42;

    b(x, 0, 0.15, w, hh, D * 0.72, rnd(16) < 0.5 ? wall : WALLS[st][0]);
    b(x, hh, 0.15, w + 0.25, 0.35, D * 0.72 + 0.25, st < 5 ? roof : '#8f938f');
    if (hh > 1.9) {
      b(x, 0.9, 0.15 + D * 0.36 + 0.02, pane, high, 0.06, PALETTE.lit, 3);
    }
  }

  const B = (x, y, z, ...q) => b(x + ox, y, z, ...q);
  const v = rnd(17);

  if (st < 2) {
    [W1 + 0.5, W1 * 0.7, W1 * 0.34].forEach((q, i) =>
      B(0, h + i * 0.5, 0, q, 0.5, D + 0.45, rnd(2) < 0.5 ? '#a98f62' : '#94794f'),
    );
  } else if (st < 4) {
    if (v < 0.5) {
      [W1 + 0.45, W1 * 0.7, W1 * 0.36].forEach((q, i) =>
        B(0, h + i * (0.5 + rnd(18) * 0.25), 0, q, 0.5 + rnd(18) * 0.25, D + 0.4, roof),
      );
    } else if (v < 0.8) {
      [1.16, 0.8, 0.42].forEach((q, i) => B(0, h + i * 0.5, 0, W1 * q, 0.5, D * q, roof));
    } else {
      B(0, h, 0, W1 + 0.5, 0.9, D * 0.9, wall);
      [1.1, 0.7, 0.35].forEach((q, i) => B(0, h + 0.9 + i * 0.5, 0, W1 + 0.6, 0.5, D * q, roof));
    }

    B(W1 * 0.28, h + 0.4, -D * 0.25, 0.45, 1.7, 0.45, PALETTE.stone);
    if (rnd(19) < 0.25) {
      smoke(ox + W1 * 0.28, h + 2.2, -D * 0.25);
    }
    if (st === 2 && rnd(21) < 0.5) {
      B(0, h * 0.5, 0, W1 + 0.06, 0.2, D + 0.06, '#6d5440');
    }
  } else if (st === 4) {
    if (big) {
      if (v < 0.5) {
        for (let i = 0; i < 3; i++) {
          const z = -D / 2 + (D * (i + 0.5)) / 3;

          B(0, h, z, W1 + 0.1, 0.45, D / 3 - 0.04, PALETTE.dark);
          B(0, h + 0.45, z - D * 0.07, W1 + 0.1, 0.45, D / 6, PALETTE.dark);
        }
      } else {
        B(0, h, 0, W1 + 0.3, 0.4, D + 0.3, PALETTE.dark);
        B(-W1 * 0.2, h + 0.4, 0, 1, 0.8, D * 0.6, PALETTE.stone);
      }

      B(W1 * 0.3, h, -D * 0.28, 0.7, 3.2 + rnd(18) * 1.6, 0.7, '#84503f');
      smoke(ox + W1 * 0.3, h + 3.4 + rnd(18) * 1.6, -D * 0.28);
    } else if (v < 0.6) {
      [W1 + 0.4, W1 * 0.68, W1 * 0.34].forEach((q, i) =>
        B(0, h + i * 0.5, 0, q, 0.5, D + 0.35, roof),
      );
    } else {
      B(0, h, 0, W1 + 0.3, 0.4, D + 0.3, PALETTE.dark);
      B(W1 * 0.25, h + 0.4, 0, 0.5, 1.1, 0.5, '#84503f');
    }
  } else if (st === 5) {
    const band = rnd(18);

    B(0, h, 0, W1 + 0.16, 0.35, D + 0.16, '#9a988f');

    if (v < 0.3) {
      B(W1 * 0.15, h + 0.35, 0, W1 * 0.5, 1, D * 0.6, WALLS[5][Math.floor(rnd(22) * 4)]);
    } else if (v < 0.55) {
      B(0, h + 0.35, 0, W1 * 0.8, 0.22, D * 0.8, '#77945f', 1);
    } else if (v < 0.8) {
      for (const z of [-0.25, 0.25]) {
        B(0, h + 0.4, z * D, W1 * 0.7, 0.15, D * 0.3, '#3f5668');
      }
    } else {
      B(-W1 * 0.2, h + 0.35, -D * 0.15, W1 * 0.55, 1.5, D * 0.65, wall);
      B(-W1 * 0.2, h + 1.85, -D * 0.15, W1 * 0.62, 0.2, D * 0.72, '#9a988f');
    }

    if (band < 0.45) {
      for (let y = 2; y < h - 0.4; y += 1.9) {
        B(0, y, 0, W1 + 0.1, 0.28, D + 0.1, '#8f938f');
      }
    } else if (band < 0.65) {
      B(W1 * 0.3, 0, D / 2 + 0.03, 0.5, h, 0.12, PALETTE.blue);
    }

    if (big && rnd(23) < 0.5) {
      for (let y = 2; y < h - 0.6; y += 1.6) {
        B(-W1 * 0.15, y, D / 2 + 0.3, W1 * 0.5, 0.14, 0.6, '#d2cdbf');
      }
    }
  } else {
    B(0, h, 0, W1 + 0.3, 0.28, D + 0.3, '#cfd3cf');

    if (v < 0.35) {
      [0.78, 0.56, 0.3].forEach((q, i) =>
        B(0, h + 0.28 + i * 0.5, 0, W1 * q, 0.5, D * q, i % 2 ? '#8fa3a9' : '#b9c0be'),
      );
    } else if (v < 0.65) {
      B(0, h + 0.28, -D * 0.15, W1 * 0.6, 1.3, D * 0.5, '#8eabb5');
      B(0, h + 1.58, -D * 0.15, W1 * 0.75, 0.2, D * 0.62, '#cfd3cf');
    } else {
      B(0, h + 0.28, 0, W1 * 0.85, 0.25, D * 0.85, '#6f8d5c', 1);
      B(W1 * 0.25, h + 0.5, D * 0.2, 0.7, 0.8, 0.7, PALETTE.forest[2], 0.3);
    }

    if (rnd(18) < 0.4) {
      B(0, h * 0.55, 0, W1 + 0.12, 0.2, D + 0.12, '#cfe9e0', 3.4);
    }
  }

  return h + 2;
}

/* ---------- world: terrain first, then regions, then each day's place ---------- */
