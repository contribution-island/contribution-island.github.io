// Draws public/island.svg, the start screen's island: node dev/island-svg.js
// Grows the built-in year, keeps the block faces the camera can see, lights them like the app does at
// sunset (see render/lighting.js and shaders/block-color.frag.glsl) and writes them as flat shapes.
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const WIDTH = 3200; // units across the drawing; coordinates are whole numbers
const THETA = 0.785;
const PHI = 1.02;
const COLOUR_STEP = 9; // colours are rounded to this, so that more faces share one path
const SMALLEST = 14; // faces showing fewer square units than this are left out

globalThis.matchMedia = () => ({ matches: false });
const vite = await createServer({
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const load = (path) => vite.ssrLoadModule(path);
const THREE = await load('three');
const { state } = await load('/src/state.js');
const { planYear } = await load('/src/data/plan-year.js');
const { sampleYear } = await load('/src/data/sample-year.js');
const { geography } = await load('/src/world/geography.js');
const { growIsland } = await load('/src/world/grow-island.js');
const { hash } = await load('/src/lib/math.js');
const { parseDate } = await load('/src/lib/format.js');

state.scene = new THREE.Scene();
state.days = sampleYear('gh');
state.unlocked = planYear(state.days);
state.firstWeekday = parseDate(state.days[0].date).getDay();
geography(1);
growIsland();

/* ---------- light ---------- */
const colour = (hex) => new THREE.Color(hex).toArray();
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scale = (a, k) => a.map((v) => v * k);
const step = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const SKY = scale(colour('#9fa6c9'), 1.75);
const SOIL = scale(colour('#8a6654'), 1.75);
const SUN = scale(colour('#ff9d5c'), 4.3);
const AIR = [0.9, 0.66, 0.5];
const sun = new THREE.Vector3(-118, 50, 74).normalize();
const NORMALS = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };

// Three.js's ACES filmic curve, then sRGB
function develop(c) {
  const [r, g, b] = scale(c, 1.12 / 0.6);
  const i = [
    0.59719 * r + 0.35458 * g + 0.04823 * b,
    0.076 * r + 0.90834 * g + 0.01566 * b,
    0.0284 * r + 0.13383 * g + 0.83777 * b,
  ].map((v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081));
  const o = [
    1.60475 * i[0] - 0.53108 * i[1] - 0.07367 * i[2],
    -0.10208 * i[0] + 1.10813 * i[1] - 0.00605 * i[2],
    -0.00327 * i[0] - 0.07276 * i[1] + 1.07602 * i[2],
  ];

  return (
    '#' +
    o
      .map((v) => {
        const c1 = Math.max(0, Math.min(1, v));
        const s = (c1 < 0.0031308 ? c1 * 12.92 : 1.055 * c1 ** (1 / 2.4) - 0.055) * 255;
        const q = Math.min(255, Math.round(s / COLOUR_STEP) * COLOUR_STEP);
        return q.toString(16).padStart(2, '0');
      })
      .join('')
  );
}

function shade(face, sunlit) {
  const { kind, side, centre, id } = face;
  let c = face.colour;
  let glow = [0, 0, 0];

  c = scale(c, 1 + (hash(centre[0] | 0, centre[1] | 0, centre[2] | 0) - 0.5) * 0.12);
  if (kind > 2.5 && kind < 3.2) {
    const lit = hash(id, 5) > 0.5 ? 1 : 0;
    const lamp =
      hash(id, 6) > 0.82 ? [0.62, 0.8, 1] : hash(id, 6) > 0.5 ? [1, 0.62, 0.3] : [1, 0.8, 0.48];

    c = mix([0.2, 0.26, 0.3], lamp, 0.55 * lit);
    glow = scale(c, 0.69 * lit);
  } else if (kind > 3.2 && kind < 3.5) {
    glow = scale(c, 1.08);
  } else if (kind > 3.5 && kind < 4.5) {
    glow = scale(c, 0.1);
  } else if (kind > 2.2 && kind < 2.5) {
    c = mix(c, [0.9, 0.97, 0.98], 0.6);
  } else if (kind > 1.5 && kind < 2.2) {
    const [x, , z] = centre;
    const along = (x + z) * 0.707;
    const across = (x - z) * 0.707;
    const ripple = Math.sin(along * 1.5 + Math.sin(across * 0.9) * 1.4) * Math.sin(across * 1.9);

    c = scale(c, 0.94 + 0.14 * Math.sin(along * 0.22 + across * 0.13));
    c = mix(c, [0.82, 0.93, 0.95], ripple > 0.72 ? 0.4 : 0);
  }

  const grey = c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1;

  c = mix([grey, grey, grey], c, 1.14).map((v) => Math.max(0, v));
  const n = NORMALS[side];
  const facing = Math.max(0, n[0] * sun.x + n[1] * sun.y + n[2] * sun.z) * sunlit;
  const sky = mix(SOIL, SKY, n[1] * 0.5 + 0.5);
  const out = c.map((v, i) => (v * (sky[i] + SUN[i] * facing)) / Math.PI + glow[i]);
  const far = 0.2 * step(2, 120, -depth(...centre)); // distance haze

  return develop(mix(mix(out, AIR, 0.4 * step(-12, -50, centre[1])), AIR, far));
}

/* ---------- camera ---------- */
const sn = Math.sin(THETA);
const cs = Math.cos(THETA);
const cp = Math.cos(PHI);
const sp = Math.sin(PHI);
const across = (x, y, z) => x * cs - z * sn;
const upward = (x, y, z) => -x * sn * cp + y * sp - z * cs * cp;
const depth = (x, y, z) => x * sn * sp + y * cp + z * cs * sp; // larger is nearer

/* ---------- faces ---------- */
const matrix = state.mesh.instanceMatrix.array;
const tint = state.mesh.instanceColor.array;
const kinds = state.mesh.geometry.attributes.aK.array;
const boxes = Array.from({ length: state.mesh.count }, (_, i) => {
  const m = i * 16;
  const size = [matrix[m], matrix[m + 5], matrix[m + 10]];
  const at = [matrix[m + 12], matrix[m + 13], matrix[m + 14]];

  return {
    lo: at.map((v, k) => v - size[k] / 2),
    hi: at.map((v, k) => v + size[k] / 2),
    colour: [...tint.slice(i * 3, i * 3 + 3)],
    kind: kinds[i],
    id: i,
  };
});

// A face is a corner and two edges. Only the sides towards the camera: +x, +y and +z
const makeFace = (box, side, lo, hi, c) => {
  const [x0, y0, z0] = lo;
  const [x1, y1, z1] = hi;
  const [p, a, b] =
    side === 'x'
      ? [
          [x1, y0, z0],
          [0, y1 - y0, 0],
          [0, 0, z1 - z0],
        ]
      : side === 'y'
        ? [
            [x0, y1, z0],
            [x1 - x0, 0, 0],
            [0, 0, z1 - z0],
          ]
        : [
            [x0, y0, z1],
            [x1 - x0, 0, 0],
            [0, y1 - y0, 0],
          ];

  return {
    p,
    a,
    b,
    side,
    colour: c,
    kind: box.kind,
    id: box.id,
    centre: p.map((v, k) => v + (a[k] + b[k]) / 2),
  };
};

const EARTH = [0.33, 0.22, 0.13];
const faces = [];

for (const box of boxes) {
  const { lo, hi, kind } = box;

  faces.push(makeFace(box, 'y', lo, hi, box.colour));
  for (const side of ['x', 'z']) {
    const band = (y0, y1, c) =>
      faces.push(makeFace(box, side, [lo[0], y0, lo[2]], [hi[0], y1, hi[2]], c));

    if (kind > 4.5) {
      // layers of earth and rock
      const mx = (lo[0] + hi[0]) / 2;
      const mz = (lo[2] + hi[2]) / 2;
      const bend = Math.sin(mx * 0.17) * 1.3 + Math.sin(mz * 0.13 + 1) * 1.5;
      const top =
        hi[1] - Math.min(hi[1] - lo[1], 1.3 + 0.5 * Math.sin(mx * 0.4) * Math.sin(mz * 0.35));
      let y = top;

      band(top, hi[1], EARTH);
      while (y > lo[1] + 0.01) {
        const layer = Math.ceil((y + bend) * 0.42 - 1e-6) - 1;
        const next = Math.max(lo[1], layer / 0.42 - bend);
        const r = hash(layer, 7);
        const rock =
          r < 0.3
            ? [0.23, 0.215, 0.2]
            : r < 0.62
              ? [0.34, 0.3, 0.26]
              : r < 0.85
                ? [0.29, 0.27, 0.255]
                : [0.42, 0.36, 0.29];

        band(next, y, scale(rock, 1 - 0.34 * step(4, 36, hi[1] - (y + next) / 2)));
        y = next;
      }
    } else if (kind > 0.5 && kind < 1.5 && hi[1] - lo[1] > 0.5) {
      const drip = lo[1] + 0.25 + 0.25 * Math.round(hash(box.id, 9));

      band(lo[1], drip, EARTH);
      band(drip, hi[1], box.colour);
    } else if (kind < 0.5) {
      const h = hi[1] - lo[1];

      if (h > 2.5) {
        band(lo[1], lo[1] + 0.9, scale(box.colour, 0.74)); // darker at the foot
        band(lo[1] + 0.9, hi[1], box.colour);
      } else {
        band(lo[1], hi[1], scale(box.colour, 0.62 + 0.38 * step(0, 1.5, h * 0.55)));
      }
    } else {
      band(lo[1], hi[1], box.colour);
    }
  }
}

/* ---------- shadows: the sun's own depth picture ---------- */
const CELL = 0.2;
const right = new THREE.Vector3(0, 1, 0).cross(sun).normalize();
const top = sun.clone().cross(right);
const REACH = 150;
const N = (REACH * 2) / CELL;
const nearSun = new Float32Array(N * N).fill(-1e9);
const dot = (v, p) => v.x * p[0] + v.y * p[1] + v.z * p[2];

// Visits the grid points inside a parallelogram given by a corner and two edges
function cover(px, py, ax, ay, bx, by, visit) {
  const det = ax * by - ay * bx;

  if (Math.abs(det) < 1e-9) {
    return;
  }
  const y0 = Math.ceil(py + Math.min(0, ay) + Math.min(0, by) - 0.5);
  const y1 = Math.floor(py + Math.max(0, ay) + Math.max(0, by) - 0.5);
  const x0 = Math.ceil(px + Math.min(0, ax) + Math.min(0, bx) - 0.5);
  const x1 = Math.floor(px + Math.max(0, ax) + Math.max(0, bx) - 0.5);

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - px;
      const dy = y + 0.5 - py;
      const s = (dx * by - dy * bx) / det;
      const t = (dy * ax - dx * ay) / det;

      if (s >= 0 && s <= 1 && t >= 0 && t <= 1) {
        visit(x, y, s, t);
      }
    }
  }
}

for (const { lo, hi } of boxes) {
  const s = hi.map((v, k) => v - lo[k]);

  for (const [p, a, b] of [
    [lo, [0, s[1], 0], [0, 0, s[2]]],
    [
      [lo[0], hi[1], lo[2]],
      [s[0], 0, 0],
      [0, 0, s[2]],
    ],
    [
      [lo[0], lo[1], hi[2]],
      [s[0], 0, 0],
      [0, s[1], 0],
    ],
  ]) {
    const g = (v) => [dot(right, v) / CELL, dot(top, v) / CELL];
    const [px, py] = g(p);
    const d = dot(sun, p);
    const da = dot(sun, a);
    const db = dot(sun, b);

    cover(px + N / 2, py + N / 2, ...g(a), ...g(b), (x, y, u, v) => {
      const i = y * N + x;

      if (x >= 0 && y >= 0 && x < N && y < N) {
        nearSun[i] = Math.max(nearSun[i], d + u * da + v * db);
      }
    });
  }
}

function sunlight({ p, a, b, side }) {
  if (side === 'x') {
    return 0; // faces away from the sun
  }
  let lit = 0;

  for (let i = 0; i < 16; i++) {
    const u = ((i % 4) + 0.5) / 4;
    const v = ((i >> 2) + 0.5) / 4;
    const q = p.map((w, k) => w + a[k] * u + b[k] * v);
    const x = Math.floor(dot(right, q) / CELL + N / 2);
    const y = Math.floor(dot(top, q) / CELL + N / 2);

    lit += nearSun[y * N + x] < dot(sun, q) + 0.45 ? 1 : 0;
  }
  return lit / 16;
}

// Large faces that are partly in shadow become smaller ones, so the shadow keeps its shape
const pieces = faces.flatMap((face) => {
  const lit = sunlight(face);
  const la = Math.hypot(...face.a);
  const lb = Math.hypot(...face.b);

  if (lit < 0.1 || lit > 0.9 || la * lb < 2.5) {
    return [{ ...face, lit }];
  }
  const na = Math.ceil(la / 1.2);
  const nb = Math.ceil(lb / 1.2);

  return Array.from({ length: na * nb }, (_, i) => {
    const a = scale(face.a, 1 / na);
    const b = scale(face.b, 1 / nb);
    const p = face.p.map((v, k) => v + a[k] * (i % na) + b[k] * Math.floor(i / na));
    const piece = { ...face, p, a, b, centre: p.map((v, k) => v + (a[k] + b[k]) / 2) };

    return { ...piece, lit: sunlight(piece) };
  });
});

/* ---------- what the camera sees ---------- */
let x0 = 1e9;
let x1 = -1e9;
let y0 = 1e9;
let y1 = -1e9;

for (const { lo, hi } of boxes) {
  x0 = Math.min(x0, across(lo[0], 0, hi[2]));
  x1 = Math.max(x1, across(hi[0], 0, lo[2]));
  y0 = Math.min(y0, upward(hi[0], lo[1], hi[2]));
  y1 = Math.max(y1, upward(lo[0], hi[1], lo[2]));
}

const unit = (WIDTH - 8) / (x1 - x0);
const fall = state.falls[0]?.material.uniforms.uO.value;
const FALL = 34;

if (fall) {
  y0 = Math.min(y0, upward(fall.x * 0.707, fall.y - FALL, fall.x * 0.707));
}
const HEIGHT = Math.ceil((y1 - y0) * unit) + 8;
const screen = (p) => [
  Math.round((across(...p) - x0) * unit + 4),
  Math.round((y1 - upward(...p)) * unit + 4),
];
const edge = (p, e) => {
  const [ax, ay] = screen(p);
  const [bx, by] = screen(p.map((v, k) => v + e[k]));

  return [bx - ax, by - ay];
};

for (const f of pieces) {
  f.s = screen(f.p);
  f.sa = edge(f.p, f.a);
  f.sb = edge(f.p, f.b);
}

const eachPoint = (f, visit) => {
  const d = depth(...f.p);
  const da = depth(...f.a);
  const db = depth(...f.b);

  cover(...f.s, ...f.sa, ...f.sb, (x, y, u, v) => {
    if (x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT) {
      visit(y * WIDTH + x, d + u * da + v * db);
    }
  });
};

// The index of the nearest face at every point
function look(list) {
  const nearest = new Float32Array(WIDTH * HEIGHT).fill(-1e9);
  const found = new Int32Array(WIDTH * HEIGHT).fill(-1);

  list.forEach((f, i) =>
    eachPoint(f, (at, d) => {
      if (d > nearest[at] + 1e-4) {
        nearest[at] = d;
        found[at] = i;
      }
    }),
  );
  return found;
}

function keepLargerThan(list, found, smallest) {
  const area = new Int32Array(list.length);

  found.forEach((i) => i >= 0 && area[i]++);
  return list.filter((f, i) => area[i] >= smallest);
}

const all = look(pieces);
let seen = keepLargerThan(pieces, all, SMALLEST);
let front = look(seen);
// Put a sliver back where leaving it out made a hole
const needed = new Set(seen);

all.forEach((i, at) => i >= 0 && front[at] < 0 && needed.add(pieces[i]));
seen = [...needed];
seen = keepLargerThan(seen, look(seen), 1);
front = look(seen);

/* ---------- painting order: whatever is in front goes later, and equal colours go together ---------- */
const after = seen.map(() => new Set());
const waiting = new Int32Array(seen.length);

seen.forEach((f, i) =>
  eachPoint(f, (at) => {
    const j = front[at];

    if (j !== i && j >= 0 && !after[i].has(j)) {
      after[i].add(j);
      waiting[j]++;
    }
  }),
);
seen.forEach((f) => (f.fill = shade(f, f.lit)));

const ready = new Map();
const done = new Uint8Array(seen.length);
const offer = (i) => {
  const { fill } = seen[i];

  ready.set(fill, [...(ready.get(fill) ?? []), i]);
};
const paths = [];
let left = seen.length;

waiting.forEach((n, i) => n || offer(i));
while (left) {
  if (!ready.size) {
    // two faces that cut through each other: take the farthest
    let far = -1;

    seen.forEach((f, i) => {
      if (!done[i] && (far < 0 || depth(...f.centre) < depth(...seen[far].centre))) {
        far = i;
      }
    });
    waiting[far] = 0;
    offer(far);
  }
  const fill = [...ready].reduce((a, b) => (b[1].length > a[1].length ? b : a))[0];
  let d = '';
  let pen = null;

  while (ready.has(fill)) {
    const batch = ready.get(fill);

    ready.delete(fill);
    for (const i of batch) {
      if (done[i]) {
        continue;
      }
      done[i] = 1;
      left--;
      const { s } = seen[i];
      let { sa, sb } = seen[i];

      // all the same way round, or faces that overlap within one path would cancel out
      if (sa[0] * sb[1] < sa[1] * sb[0]) {
        [sa, sb] = [sb, sa];
      }
      const pair = ([x, y]) => `${x}${y < 0 ? '' : ' '}${y}`;

      d += pen ? `m${pair([s[0] - pen[0], s[1] - pen[1]])}` : `M${pair(s)}`;
      d += `l${pair(sa)}l${pair(sb)}l${pair([-sa[0], -sa[1]])}z`;
      pen = s;
      for (const j of after[i]) {
        if (!--waiting[j] && !done[j]) {
          offer(j);
        }
      }
    }
  }
  paths.push(`<path fill="${fill}" stroke="${fill}" d="${d}"/>`);
}

/* ---------- waterfall: strips that fade out ---------- */
let water = '';

if (fall) {
  const at = (v, y) => screen([(fall.x + v) * 0.707 + 0.6, y, (fall.x - v) * 0.707 + 0.6]);
  const strips = 22;
  const [, yTop] = at(fall.z, fall.y);
  const [, yEnd] = at(fall.z, fall.y - FALL);

  water += `<linearGradient id="w" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${yTop}" y2="${yEnd}"><stop stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="f" maskUnits="userSpaceOnUse" x="0" y="0" width="${WIDTH}" height="${HEIGHT}"><path fill="url(#w)" d="M0 0h${WIDTH}v${HEIGHT}H0z"/></mask><g mask="url(#f)">`;
  for (let i = 0; i < strips; i++) {
    const v = fall.z + (i / strips - 0.5) * fall.w;
    const [xa] = at(v, 0);
    const [xb] = at(v + fall.w / strips, 0);
    const end = yEnd - Math.round(hash(i, 3) * 90);

    water += `<path fill="${['#5f9fb0', '#78b3bf', '#8fc3ca', '#4f8fa6'][Math.floor(hash(i, 1) * 4)]}" d="M${xa} ${yTop}H${xb + 1}V${end}H${xa}z"/>`;
    for (let k = 0; k < 4; k++) {
      const y = Math.round(yTop + hash(i, k, 5) * (end - yTop) * 0.9);

      water += `<path fill="#d8ecec" opacity=".7" d="M${xa} ${y}H${xb}v${20 + Math.round(hash(i, k, 6) * 60)}H${xa}z"/>`;
    }
  }
  water += `</g><path fill="#eef3ee" d="M${at(fall.z - fall.w / 2, 0)[0]} ${yTop}H${at(fall.z + fall.w / 2, 0)[0]}v14H${at(fall.z - fall.w / 2, 0)[0]}z"/>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH / 2}" height="${Math.round(HEIGHT / 2)}"><g stroke-width="1.5" stroke-linejoin="round">${paths.join('')}</g>${water}</svg>\n`;

writeFileSync('public/island.svg', svg);
console.log(
  `public/island.svg: ${WIDTH / 2} x ${Math.round(HEIGHT / 2)}, ${seen.length} faces, ${paths.length} paths, ${Math.round(svg.length / 1024)} KB`,
);
await vite.close();
process.exit(0);
