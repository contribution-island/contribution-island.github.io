import * as THREE from 'three';
import { hash } from '../lib/math.js';
import { tileUniforms, uniforms } from './uniforms.js';
import { state } from '../state.js';
import particlesVert from '../shaders/particles.vert.glsl?raw';
import particlesFrag from '../shaders/particles.frag.glsl?raw';
import lamplightVert from '../shaders/lamplight.vert.glsl?raw';
import lamplightFrag from '../shaders/lamplight.frag.glsl?raw';

// Smoke, mist and lamplight: three instanced quads' worth of draw calls, no real light sources
export function instancedQuads(n, attrs) {
  const g = new THREE.InstancedBufferGeometry();
  const p = new THREE.PlaneGeometry(1, 1);

  g.index = p.index;
  g.setAttribute('position', p.attributes.position);
  g.instanceCount = n;

  for (const k in attrs) {
    g.setAttribute(
      k,
      new THREE.InstancedBufferAttribute(new Float32Array(attrs[k][1]), attrs[k][0]),
    );
  }

  return g;
}

export function makeParticles() {
  for (const m of [state.particles, state.lamplight]) {
    if (m) {
      state.scene.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    }
  }

  const K = new THREE.Color();
  const un = {
    ...tileUniforms,
    ...uniforms,
  };

  state.particles = new THREE.Mesh(
    instancedQuads(state.particleSources.length, {
      aP: [3, state.particleSources.flatMap((p) => p.slice(0, 3))],
      aM: [3, state.particleSources.flatMap((p, i) => [p[3], hash(i, 61), p[4]])],
    }),
    new THREE.ShaderMaterial({
      uniforms: un,
      transparent: true,
      depthWrite: false,
      vertexShader: particlesVert,
      fragmentShader: particlesFrag,
    }),
  );
  state.lamplight = new THREE.Mesh(
    instancedQuads(state.lightSources.length, {
      aP: [3, state.lightSources.flatMap((g) => g.slice(0, 3))],
      aM: [4, state.lightSources.flatMap((g) => [g[3], g[4], g[6], g[7]])],
      aC: [
        3,
        state.lightSources.flatMap((g) => {
          K.set(g[5]).convertLinearToSRGB();
          return [K.r, K.g, K.b];
        }),
      ],
    }),
    new THREE.ShaderMaterial({
      uniforms: un,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      vertexShader: lamplightVert,
      fragmentShader: lamplightFrag,
      side: THREE.DoubleSide,
    }),
  );

  for (const m of [state.particles, state.lamplight]) {
    m.frustumCulled = false;
    state.scene.add(m);
  }

  state.particles.renderOrder = 3;
  state.lamplight.renderOrder = 2;
}
