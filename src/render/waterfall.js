import * as THREE from 'three';
import { hash, lerp } from '../lib/math.js';
import { uniforms } from './uniforms.js';
import { state } from '../state.js';
import { SQRT_HALF } from '../world/layout.js';
import waterfallVert from '../shaders/waterfall.vert.glsl?raw';
import waterfallFrag from '../shaders/waterfall.frag.glsl?raw';

// The fall is a few curved sheets with scrolling noise, not boxes
export function makeWaterfall(lip) {
  for (const f of state.falls) {
    state.scene.remove(f);
    f.geometry.dispose();
    f.material.dispose();
  }

  state.falls = [];
  if (!lip.length) {
    return;
  }
  const u = lip.map((l) => (l[0] + l[1]) * SQRT_HALF);
  const v = lip.map((l) => (l[0] - l[1]) * SQRT_HALF);
  const U0 = Math.max(...u) - 0.3;
  const v0 = Math.min(...v) - 0.7;
  const v1 = Math.max(...v) + 0.7;
  const y = Math.max(...lip.map((l) => l[2]));
  const t = Math.max(...lip.map((l) => l[3]));

  for (let n = 0; n < 3; n++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1, 16, 48),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          ...uniforms,
          uO: {
            value: new THREE.Vector4(U0, y + 0.1, (v0 + v1) / 2, v1 - v0),
          },
          uN: {
            value: n,
          },
          uB: {
            value: t,
          },
        },
        vertexShader: waterfallVert,
        fragmentShader: waterfallFrag,
      }),
    );

    m.frustumCulled = false;
    m.renderOrder = 1 + n * 0.1;
    state.scene.add(m);
    state.falls.push(m);
  }

  const at = (k, d) => {
    const a = lerp(v0, v1, k);
    const b = U0 + d;

    return [(b + a) * SQRT_HALF, (b - a) * SQRT_HALF];
  };

  for (let i = 0; i < 16; i++) {
    const [a, c] = at(hash(i, 63), 3.5);

    state.particleSources.push([a, y - 28, c, 1, t + 2]);
  }

  for (let i = 0; i < 8; i++) {
    const [a, c] = at(hash(i, 64), 1);

    state.particleSources.push([a, y + 0.4, c, 2, t + 2]);
  }

  for (let i = 0; i < 46; i++) {
    const [a, c] = at(-0.1 + hash(i, 65) * 1.2, 1 + hash(i, 66) * 1.6);

    state.particleSources.push([a, y, c, 4, t + 2]);
  }

  const [a, c] = at(0.5, 3);

  state.islandBounds.push(a, y - 31, c);
}
