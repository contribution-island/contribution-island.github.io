import {
  boxesToMesh,
  createBlockMaterial,
  createDepthMaterial,
} from '../../render/block-material.js';
import { makeTiles } from '../../render/calendar-tiles.js';
import { makeOutlines } from '../../render/outlines.js';
import { makeParticles } from '../../render/particles.js';
import { state } from '../../state.js';
import { LANDMARK_SPOTS, cellIndex } from '../layout.js';

// Turn the boxes into meshes
export function finishBuild(build) {
  state.landmarkPoints = {
    light: [state.lighthouseIsle.x, 8, state.lighthouseIsle.z],
    tower: state.landmarkPoints.tower,
  };

  if (state.builtAt.light !== undefined) {
    for (const a of [-6, 6]) {
      for (const c of [-6, 6]) {
        state.islandBounds.push(
          state.lighthouseIsle.x + a,
          2,
          state.lighthouseIsle.z + c,
          state.lighthouseIsle.x,
          18,
          state.lighthouseIsle.z,
          state.lighthouseIsle.x,
          -13,
          state.lighthouseIsle.z,
        );
      }
    }
  }

  for (const k in LANDMARK_SPOTS) {
    state.landmarkPoints[k] = [
      LANDMARK_SPOTS[k][0],
      build.heights[cellIndex(LANDMARK_SPOTS[k][0], LANDMARK_SPOTS[k][1])] + 6,
      LANDMARK_SPOTS[k][1],
    ];
  }

  if (state.mesh) {
    state.scene.remove(state.mesh);
    state.mesh.geometry.dispose();
    state.mesh.material.dispose();
    state.mesh.customDepthMaterial.dispose();
    state.scene.remove(state.tiles);
    state.tiles.geometry.dispose();
    state.tiles.material.dispose();
  }

  state.mesh = boxesToMesh(build.boxes, createBlockMaterial());
  state.mesh.customDepthMaterial = createDepthMaterial();
  state.mesh.castShadow = state.mesh.receiveShadow = true;
  state.scene.add(state.mesh);
  makeTiles();
  makeParticles();
  makeOutlines();
}
