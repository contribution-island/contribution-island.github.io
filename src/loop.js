import { paintStory, tellStory } from './export/story.js';
import { byId, reducedMotion } from './lib/dom.js';
import { lighting } from './render/lighting.js';
import { outlineMaterial } from './render/outlines.js';
import { tileUniforms, uniforms } from './render/uniforms.js';
import { state } from './state.js';
import { pointers } from './ui/controls.js';
import { updateLabels } from './ui/labels.js';
import { updateReadout } from './ui/readout.js';
import { MORPH_DAYS, setPlay, timelineEnd } from './ui/timeline.js';
import { updateCamera, updateLayout } from './view/camera.js';

// Measure the real drawing speed and ease off on slower machines
export const speedMeter = {
  n: 0,
  t: 0,
  slow: 0,
};

export function measureSpeed(raw) {
  speedMeter.n++;
  speedMeter.t += raw;
  if (speedMeter.t < 2) {
    return;
  }
  const f = speedMeter.n / speedMeter.t;

  speedMeter.n = speedMeter.t = 0;
  byId('perf').textContent =
    `Drawing ${f.toFixed(0)} frames a second, ${state.mesh.count.toLocaleString('en')} blocks`;

  if (f < 26 && !state.recorder && document.hasFocus()) {
    if (++speedMeter.slow === 2 && state.renderer.getPixelRatio() > 1) {
      state.renderer.setPixelRatio(1);
      updateLayout();
    }
  } else {
    speedMeter.slow = 0;
  }
}

export function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - state.lastFrameTime) / 1000 || 0;
  const dt = Math.min(0.05, raw);

  state.lastFrameTime = now;
  state.frameCount++;
  if (raw < 1) {
    measureSpeed(raw);
  }
  if (state.story) {
    tellStory(Math.min(0.4, raw));
  }
  uniforms.uClock.value += reducedMotion ? 0 : dt;

  if (state.playing) {
    state.clock += (dt * state.playbackSpeed * (state.days.length + 25)) / 30;

    if (state.clock >= timelineEnd()) {
      state.clock = timelineEnd();
      setPlay(false);
    }

    state.day = Math.max(0, Math.min(state.days.length - 1, Math.floor(state.clock)));
    updateReadout();
    state.shadowsDirty = true;
  }

  const L = uniforms.uLead;

  if (state.calendarMorph) {
    const s = Math.sign(state.calendarMorph.to - state.calendarMorph.v);

    state.calendarMorph.v += s * state.calendarMorph.speed * dt;

    if ((state.calendarMorph.to - state.calendarMorph.v) * s <= 0) {
      state.calendarMorph.v = state.calendarMorph.to;
      if (!state.inCalendar) {
        state.calendarMorph = null;
      }
    }

    state.shadowsDirty = true;
    L.value = MORPH_DAYS;
    uniforms.uT.value = state.calendarMorph ? state.calendarMorph.v : state.clock;
  } else {
    const run = state.playing || state.story;
    const lead = run ? 12 : 0;

    if (Math.abs(L.value - lead) > 0.01) {
      L.value = run ? lead : L.value * Math.exp(-dt * 7);
      if (!run && L.value < 0.05) {
        L.value = 0;
      }
      state.shadowsDirty = true;
    }

    uniforms.uT.value = state.clock;
  }

  const wantShow = state.playing || state.calendarMorph ? 1 : 0;

  tileUniforms.uShow.value += (wantShow - tileUniforms.uShow.value) * (1 - Math.exp(-dt * 9));
  if (state.calendarMorph) {
    tileUniforms.uShow.value = 1;
  }
  const ws = state.playing ? 1 : state.calendarMorph ? 0 : state.sheetPosition;

  state.sheetPosition += (ws - state.sheetPosition) * (1 - Math.exp(-dt * 6));
  state.tiles.visible = tileUniforms.uShow.value > 0.02 && state.view !== 'street';
  // Turning during a camera move would keep the move from ever arriving
  if (!reducedMotion && !pointers.size && !state.cameraGoal && state.view === 'orbit') {
    state.theta += dt * 0.16;
  }

  if (state.tour) {
    if (state.tour.t <= 0) {
      state.cameraGoal = [...state.tour.p[state.tour.i % state.tour.p.length]];
      state.cameraPace = 0.9;
      state.tour.i++;
      state.tour.t = 7.5;
    }

    state.tour.t -= dt;
    if (!state.cameraGoal) {
      state.theta += dt * 0.03;
    }
  }

  const go = (u, t, s = 3) => {
    const a = u.value;

    u.value = Math.abs(t - a) < 0.002 ? t : a + (t - a) * (1 - Math.exp(-dt * s));
    return u.value !== a;
  };

  if (!state.hoveredQuarter && (state.selectedQuarter || state.selectedMonth)) {
    uniforms.uPick.value = state.selectedQuarter || Math.floor((state.selectedMonth - 1) / 3) + 1;
  }

  uniforms.uMonth.value = state.hoveredQuarter ? 0 : state.selectedMonth;
  go(uniforms.uNight, state.light === 'night' ? 1 : 0, state.story ? 1.6 : 3);

  if (go(uniforms.uDusk, state.light === 'dusk' ? 1 : 0, state.story ? 1.2 : 3)) {
    state.shadowsDirty = true;
  }

  go(uniforms.uHeat, state.heatmap ? 1 : 0, 5);
  go(
    uniforms.uDim,
    (state.hoveredQuarter || state.selectedQuarter || state.selectedMonth) &&
      !state.story &&
      !state.inCalendar
      ? 1
      : 0,
    7,
  );
  uniforms.uFar.value = state.view === 'street' ? 0 : 1;
  state.outlines.forEach(
    (m, i) =>
      (m.visible =
        uniforms.uDim.value > 0.05 && uniforms.uPick.value === i + 1 && state.view !== 'street'),
  );
  outlineMaterial.opacity = uniforms.uDim.value * 0.8;
  lighting();
  updateCamera(dt);
  updateLabels();
  document.body.classList.toggle('close', state.zoom < 0.75 || state.view === 'street');

  if (
    state.shadowsDirty &&
    (state.frameCount % 3 === 0 || !(state.playing || state.calendarMorph || state.story))
  ) {
    state.renderer.shadowMap.needsUpdate = true;
    state.shadowsDirty = false;
  }

  state.renderer.render(state.scene, state.activeCamera);

  if (state.recorder && state.story && state.storyCaption.a) {
    paintStory(state.recorder.c, state.recorder.c.width, state.recorder.c.height);
  }
}
