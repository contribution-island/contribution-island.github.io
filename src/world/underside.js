import { hash, noise } from '../lib/math.js';
import { terrain } from './layout.js';

export const ROCK_LOBES = Array.from(
  {
    length: 12,
  },
  (_, i) => {
    const a = i * 2.4 + hash(i, 50);
    const r = 8 + Math.sqrt(i) * 13.5;

    return [
      Math.cos(a) * r,
      Math.sin(a) * r,
      9 + hash(i, 51) * 15,
      8 + hash(i, 53) * 12,
      5 + hash(i, 52) * 19,
      0.7 + hash(i, 54) * 1.5,
    ];
  },
);

export function undersideDepth(x, z, dc) {
  let d = 1.5 + Math.pow(dc, 0.88) * 1.05 + noise(x * 0.1, z * 0.1, 12) * 5 * Math.min(1, dc / 5);
  const k0 = terrain.k;

  for (const [a, b, rx, rz, h, p] of ROCK_LOBES) {
    const q =
      Math.hypot((x / k0 - a) / rx, (z / k0 - b) / rz) * (1 + noise(x * 0.2, z * 0.2, 59) * 0.25);

    if (q < 1) {
      d += h * k0 * Math.pow(1 - q, p) * Math.min(1, dc / 9);
    }
  }

  const k = dc < 4 ? 2 : 4;

  return Math.max(2, Math.round(d / k) * k);
}
