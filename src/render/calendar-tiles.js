import * as THREE from 'three';
import { tileUniforms, uniforms } from './uniforms.js';
import { state } from '../state.js';
import tilesVert from '../shaders/tiles.vert.glsl?raw';
import tilesFrag from '../shaders/tiles.frag.glsl?raw';

export function makeTiles() {
  const N = state.days.length;
  const g = new THREE.InstancedBufferGeometry();
  const p = new THREE.PlaneGeometry(1, 1);

  g.index = p.index;
  g.setAttribute('position', p.attributes.position);
  g.instanceCount = N;
  const a = new Float32Array(N * 3);
  const s = new Float32Array(N * 3);
  const c = new Float32Array(N * 3);
  const K = new THREE.Color();
  const cols = Math.ceil((N + state.firstWeekday) / 7);
  const PAL = ['#eef0ea', '#a8cf97', '#64a765', '#327a47', '#134a29'];

  state.days.forEach((d, dayIndex) => {
    const q = dayIndex + state.firstWeekday;
    const t = state.sites[dayIndex] || {
      x: 0,
      y: 0,
      z: 0,
    };

    a.set([Math.floor(q / 7) - (cols - 1) / 2, 3 - (q % 7), dayIndex], dayIndex * 3);
    s.set([t.x, (t.top || t.y) + 0.5, t.z], dayIndex * 3);
    K.set(PAL[d.bin]).convertLinearToSRGB();
    c.set([K.r, K.g, K.b], dayIndex * 3);
  });
  g.setAttribute('aG', new THREE.InstancedBufferAttribute(a, 3));
  g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 3));
  g.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 3));
  state.tiles = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: {
        ...tileUniforms,
        uT: uniforms.uT,
        uLead: uniforms.uLead,
      },
      depthTest: false,
      transparent: true,
      vertexShader: tilesVert,
      fragmentShader: tilesFrag,
    }),
  );
  state.tiles.frustumCulled = false;
  state.tiles.renderOrder = 5;
  state.scene.add(state.tiles);
}
