import * as THREE from 'three';
import { uniforms } from './uniforms.js';
import blockHeadVert from '../shaders/block-head.vert.glsl?raw';
import blockBodyVert from '../shaders/block-body.vert.glsl?raw';
import blockHeadFrag from '../shaders/block-head.frag.glsl?raw';
import blockColorFrag from '../shaders/block-color.frag.glsl?raw';
import blockEmissiveFrag from '../shaders/block-emissive.frag.glsl?raw';
import blockAirFrag from '../shaders/block-air.frag.glsl?raw';

export const patchMaterial = (depth) => (s) => {
  Object.assign(s.uniforms, uniforms);
  s.vertexShader = blockHeadVert + s.vertexShader.replace('#include <begin_vertex>', blockBodyVert);
  if (depth) {
    return;
  }
  s.fragmentShader =
    blockHeadFrag +
    s.fragmentShader
      .replace('#include <color_fragment>', blockColorFrag)
      .replace('#include <emissivemap_fragment>', blockEmissiveFrag)
      .replace('#include <opaque_fragment>', blockAirFrag);
};

// kinds: 0 plain, 1 grass block, 2 water, 3 glowing, 4 gold, 5 ground body rising from below
export const createBlockMaterial = () => {
  const m = new THREE.MeshLambertMaterial();

  m.onBeforeCompile = patchMaterial(false);
  return m;
};

export const createDepthMaterial = () => {
  const m = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
  });

  m.onBeforeCompile = patchMaterial(true);
  return m;
};

export function boxesToMesh(list, mat) {
  const g = new THREE.BoxGeometry(1, 1, 1);
  const m = new THREE.InstancedMesh(g, mat, list.length);
  const M = new THREE.Matrix4();
  const C = new THREE.Color();
  const t = new Float32Array(list.length);
  const k = new Float32Array(list.length);
  const tg = new Float32Array(list.length);

  list.forEach((b, i) => {
    M.makeScale(b[3], b[4], b[5]);
    M.setPosition(b[0], b[1] + b[4] / 2, b[2]);
    m.setMatrixAt(i, M);
    C.set(b[6]);
    if (b[9]) {
      C.multiplyScalar(b[9]);
    }
    m.setColorAt(i, C);
    t[i] = b[7];
    k[i] = b[8];
    tg[i] = b[10] || 0;
  });
  g.setAttribute('aT', new THREE.InstancedBufferAttribute(t, 1));
  g.setAttribute('aK', new THREE.InstancedBufferAttribute(k, 1));
  g.setAttribute('aH', new THREE.InstancedBufferAttribute(tg, 1));
  m.frustumCulled = false;
  return m;
}

/* ---------- palette from the review ---------- */
