import * as THREE from 'three';
import { mixColor } from '../lib/color.js';
import { lerp } from '../lib/math.js';
import { moveBirds } from './birds.js';
import { uniforms } from './uniforms.js';
import { state } from '../state.js';

// Sharper shadows in the street, whole-island shadows everywhere else
export function shadowArea(x, z, r) {
  if (
    Math.abs(state.shadowArea.x - x) + Math.abs(state.shadowArea.z - z) < 6 &&
    state.shadowArea.r === r
  ) {
    return;
  }

  state.shadowArea = {
    x,
    z,
    r,
  };
  Object.assign(state.sun.shadow.camera, {
    left: -r,
    right: r,
    top: r,
    bottom: -r,
  });
  state.sun.shadow.camera.updateProjectionMatrix();
  state.sun.target.position.set(x, 0, z);
  state.sun.target.updateMatrixWorld();
  state.shadowsDirty = true;
}

export function lighting() {
  const v = uniforms.uNight.value;
  const g = uniforms.uDusk.value;
  const tri = (a, b, c) => mixColor(a, b, g).lerp(new THREE.Color(c), v);

  state.hemi.color = tri('#c4d9ea', '#9fa6c9', '#7488c6');
  state.hemi.groundColor = tri('#85765a', '#8a6654', '#20283e');
  state.hemi.intensity = lerp(
    lerp(state.view === 'street' ? 1.9 : 1.12, state.view === 'street' ? 2.1 : 1.75, g),
    state.view === 'street' ? 2.4 : 1.35,
    v,
  );
  state.sun.color = tri('#ffdba2', '#ff9d5c', '#93a9e2');
  state.sun.intensity = lerp(lerp(3.75, 4.3, g), 1.15, v);
  state.sun.position.set(
    state.shadowArea.x + lerp(25, -118, g),
    lerp(125, 50, g),
    state.shadowArea.z + lerp(112, 74, g),
  );
  state.clouds.material.emissiveIntensity = 0.5 - v * 0.42 - g * 0.15;
  state.clouds.material.color = tri('#ffffff', '#ffd2b0', '#ffffff');
  state.clouds.rotation.y = uniforms.uClock.value * 0.006;
  state.stars.material.opacity = v;
  moveBirds(uniforms.uClock.value);
  state.birds.visible = v < 0.5 && !state.inCalendar && !state.calendarMorph;
  const b = state.lighthouseBeam.material.uniforms;
  const a = uniforms.uClock.value * 0.4 + 2.4;
  const w = new THREE.Vector3();

  state.lighthouseBeam.visible =
    uniforms.uT.value > (state.builtAt.light ?? 1e6) + 3 && v + g > 0.05;
  b.uP.value.set(state.lighthouseIsle.x, 13.3 + 2, state.lighthouseIsle.z + 1);
  b.uD.value.set(Math.sin(a), -0.1, Math.cos(a)).normalize();
  state.activeCamera.getWorldDirection(w);
  b.uS.value.crossVectors(b.uD.value, w).normalize();
  b.uI.value = Math.max(v * 0.85, g * 0.3);

  if (state.dayPin.visible) {
    const [x, y, z] = state.dayPin.userData;
    const q = state.view === 'street' ? 0.35 : state.viewHalfHeight * 0.018;

    state.dayPin.position.set(x, y + q * 1.9 + Math.sin(uniforms.uClock.value * 3) * q * 0.3, z);
    state.dayPin.scale.set(q * 0.7, q, q * 0.7);
    state.dayPin.rotation.y = uniforms.uClock.value * 1.5;
  }
}
