// Deterministic hash and smooth noise: the same input always grows the same island.
export const hash = (a, b = 0, c = 0) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177);

  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export const lerp = (a, b, t) => a + (b - a) * t;

export const smoothstep = (a, b, x) => {
  x = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

export const noise = (x, z, s) => {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const u = smoothstep(0, 1, x - i);
  const v = smoothstep(0, 1, z - j);

  return (
    lerp(
      lerp(hash(i, j, s), hash(i + 1, j, s), u),
      lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), u),
      v,
    ) *
      2 -
    1
  );
};
