import * as THREE from 'three';
import { LoadError } from './data/load-errors.js';
import { LANDMARKS } from './data/plan-year.js';
import { byId } from './lib/dom.js';
import { frame } from './loop.js';
import { createScene } from './render/scene.js';
import { state } from './state.js';
import { wireControls } from './ui/controls.js';
import { loadYear } from './ui/load-year.js';
import { hideStart } from './ui/start-screen.js';
import { updateCamera, updateLayout } from './view/camera.js';
import { setLight, setView } from './view/modes.js';
import { terrain } from './world/layout.js';

export async function showIsland(days, name) {
  byId('ach').innerHTML = LANDMARKS.map(
    (g) => `<li><button><b>${g.name}</b><span></span><i></i></button></li>`,
  ).join('');
  byId('labels').innerHTML = '<button><b></b><span></span></button>'.repeat(7);

  try {
    createScene();
  } catch {
    throw new LoadError('no_graphics');
  }

  if (import.meta.env.DEV) {
    const { addTestData } = await import('./dev/test-data.js');

    addTestData(days, name);
  }

  wireControls();
  loadYear(days, name);
  hideStart(); // before measuring the panels it covers
  setView('diorama', true);
  setLight('day');
  updateLayout();
  updateCamera(0);
  requestAnimationFrame(frame);
}

const framingReport = () => {
  const v = new THREE.Vector3();
  let a = 1e9;
  let b = -1e9;
  let c = 1e9;
  let d = -1e9;

  for (let i = 0; i < state.islandBounds.length; i += 3) {
    v.set(state.islandBounds[i], state.islandBounds[i + 1], state.islandBounds[i + 2]).project(
      state.activeCamera,
    );
    const x = ((v.x + 1) / 2) * state.viewBox.W;
    const y = ((1 - v.y) / 2) * state.viewBox.Hh;

    a = Math.min(a, x);
    b = Math.max(b, x);
    c = Math.min(c, y);
    d = Math.max(d, y);
  }

  return [
    (b - a) / state.viewBox.w,
    (d - c) / state.viewBox.h,
    a,
    c,
    state.viewBox.Hh - state.viewBox.bot - d,
  ].map((n) => +n.toFixed(2));
};

window.islandStats = () => ({
  open: state.openShare,
  boxes: state.mesh.count,
  land: terrain.cells.length,
  missing: state.sites.filter((site) => !site).length,
  k: terrain.k,
  scale: state.thresholdScale,
  fill: framingReport(),
});
