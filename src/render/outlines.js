import * as THREE from 'three';
import { state } from '../state.js';
import { QUARTERS, cellIndex, nearestQuarter, terrain } from '../world/layout.js';

// Outline of each quarter, for when it is selected
export function makeOutlines() {
  for (const r of state.outlines) {
    state.scene.remove(r);
    r.geometry.dispose();
  }

  state.outlines = QUARTERS.map((quarter, quarterIndex) => {
    const p = [];

    for (const [x, z] of terrain.cells) {
      const cell = cellIndex(x, z);

      if (state.topHeight[cell] < -50 || nearestQuarter(x, z) !== quarterIndex) {
        continue;
      }

      for (const [a, c] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const j = cellIndex(x + a, z + c);
        const sea = state.topHeight[j] < -50;

        if (!sea && nearestQuarter(x + a, z + c) === quarterIndex) {
          continue;
        }
        const y = Math.max(state.groundHeight[cell], sea ? -9 : state.groundHeight[j]) + 0.22;
        const X = x + 0.5 + a * 0.5;
        const Z = z + 0.5 + c * 0.5;

        p.push(X - c * 0.5, y, Z - a * 0.5, X + c * 0.5, y, Z + a * 0.5);
      }
    }

    const l = new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)),
      outlineMaterial,
    );

    l.visible = false;
    l.renderOrder = 4;
    state.scene.add(l);
    return l;
  });
}

export const outlineMaterial = new THREE.LineBasicMaterial({
  color: '#fff3c4',
  transparent: true,
});
