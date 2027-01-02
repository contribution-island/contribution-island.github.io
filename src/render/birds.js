import * as THREE from 'three';
import { state } from '../state.js';

export function makeBirds() {
  state.birds = new THREE.Group();
  const w = new THREE.BufferGeometry();

  w.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([0, 0, -0.45, 0, 0, 0.45, 1.5, 0, -0.1], 3),
  );
  const m = new THREE.MeshBasicMaterial({
    color: '#47545a',
    side: THREE.DoubleSide,
  });

  for (let i = 0; i < 9; i++) {
    const b = new THREE.Group();
    const l = new THREE.Mesh(w, m);
    const q = new THREE.Mesh(w, m);

    q.scale.x = -1;
    b.add(l, q);
    state.birds.add(b);
  }

  state.scene.add(state.birds);
}

export function moveBirds(c) {
  state.birds.children.forEach((b, i) => {
    const g = i < 5 ? 0 : 1;
    const a = c * (g ? -0.1 : 0.13) + g * 2 + (i % 5) * 0.07;
    const r = (g ? 52 : 74) + (i % 3) * 2.5;

    b.position.set(
      Math.cos(a) * r,
      (g ? 38 : 31) + Math.sin(c * 0.5 + i) * 1.5 + (i % 2),
      Math.sin(a) * r,
    );
    b.rotation.y = -a + (g ? Math.PI : 0);
    const f = Math.sin(c * 7 + i * 1.7) * 0.55;

    b.children[0].rotation.z = f;
    b.children[1].rotation.z = -f;
  });
}

/* ---------- view ---------- */
