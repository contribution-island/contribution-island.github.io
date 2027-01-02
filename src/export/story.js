import * as THREE from 'three';
import { LANDMARKS } from '../data/plan-year.js';
import { STAGES } from '../data/scale.js';
import { mixColor } from '../lib/color.js';
import { byId } from '../lib/dom.js';
import { contributionsText, longDate } from '../lib/format.js';
import { lerp, smoothstep } from '../lib/math.js';
import { uniforms } from '../render/uniforms.js';
import { state } from '../state.js';
import { hideTooltip } from '../ui/picking.js';
import { updateReadout } from '../ui/readout.js';
import { pickPart } from '../ui/selection.js';
import { goToDay, setCalendarView, setPlay, timelineEnd } from '../ui/timeline.js';
import { lookPoint, restingView, updateLayout } from '../view/camera.js';
import { setLight, setPresent, setView } from '../view/modes.js';
import { QUARTERS } from '../world/layout.js';

export const STORY_SECONDS = 27;

export function startStory(rec) {
  const was = state.light;

  setPresent(true, false);
  setView('diorama', true);
  setLight('day');
  document.body.classList.add('story');
  state.calendarMorph = null;
  setCalendarView(false);
  setPlay(false);
  pickPart(0, 0);
  state.selectedDay = null;
  state.heatmap = false;
  byId('heat').setAttribute('aria-pressed', false);
  uniforms.uLand.value = 1;
  state.clock = -13;
  state.day = 0;
  state.shownDay = -2;
  state.story = {
    t: 0,
    was,
    rec,
  };
  updateLayout();
  byId('exit').textContent = rec ? 'Cancel recording' : 'Stop';
  hideTooltip();
}

export function endStory(done) {
  if (!state.story) {
    return;
  }
  const s = state.story;

  state.story = null;
  uniforms.uLand.value = 0;
  state.cameraLift = 0;
  byId('fog').style.opacity = 0;
  byId('cap').innerHTML = '';
  document.body.classList.remove('story');
  byId('exit').textContent = 'Exit';

  if (s.rec && state.recorder) {
    state.recorder.keep = done;
    state.recorder.rec.stop();
  }

  setPresent(false);
  setLight(s.was);
  setView('diorama', true);
  goToDay(state.days.length - 1);
  if (s.rec || done) {
    byId('dShare').open = true;
  }
}

export function tellStory(dt) {
  const t = (state.story.t += dt);
  const N = state.days.length;
  const L = state.days.at(-1);
  const e = Math.min(1, t / 22);

  if (t >= STORY_SECONDS) {
    return endStory(true);
  }
  state.clock = t < 3 ? -13 : t < 22 ? lerp(-4, timelineEnd(), (t - 3) / 19) : timelineEnd();
  state.day = Math.max(0, Math.min(N - 1, Math.floor(state.clock)));
  updateReadout();
  state.shadowsDirty = true;
  state.cameraGoal = null;
  state.tour = null;
  // One full turn that settles on the finished island
  state.theta = restingView('diorama')[0] - 6.2832 * (1 - smoothstep(0, 1, e));
  state.phi = lerp(1.2, restingView('diorama')[1], smoothstep(0, 9, t));
  const z = smoothstep(2, 6, t) * (1 - smoothstep(8, 16, t));
  const quarter = QUARTERS[0];

  state.zoom = lerp(lerp(1.15, 1, smoothstep(0, 4, t)), 0.5, z);
  lookPoint.x = lerp(0, quarter.x, z);
  lookPoint.z = lerp(3, quarter.z * 0.8, z);
  lookPoint.y = 1;
  state.cameraLift = state.viewHalfHeight * 1.5 * Math.pow(1 - smoothstep(0, 3, t), 1.5);
  const l = t < 15.5 ? 'day' : t < 20.5 ? 'dusk' : 'night';

  if (l !== state.light) {
    setLight(l);
  }
  byId('fog').style.opacity = state.storyCaption.fog = 1 - smoothstep(0.2, 2.8, t);
  const d = state.days[state.day];
  const un = LANDMARKS.filter(
    (g) =>
      state.day - state.unlocked[g.id] >= 0 &&
      state.day - state.unlocked[g.id] < 26 &&
      state.clock > 0,
  ).pop();
  const a =
    t < 3
      ? ['Contribution island', byId('sub').textContent]
      : t < 22
        ? [
            STAGES[d.stage][1],
            `${longDate(d.date)}, ${contributionsText(d.sum).toLowerCase()} so far` +
              (un ? `. ${un.name} built` : ''),
          ]
        : [
            contributionsText(L.sum),
            `${L.act} active days, ${L.best}-day best streak, ${L.top} on the busiest day`,
          ];

  if (a.join() !== state.storyCaption.key) {
    state.storyCaption.key = a.join();
    state.storyCaption.a = a;
    byId('cap').innerHTML = '<h2></h2><p></p>';
    byId('cap').children[0].textContent = a[0];
    byId('cap').children[1].textContent = a[1];
  }
}

export function paintStory(c, W, H2) {
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H2);
  const v = uniforms.uNight.value;
  const k = uniforms.uDusk.value;
  const mixc = (i) =>
    mixColor(['#7fb2cd', '#b9d8de', '#efe3c9'][i], ['#54698f', '#d69a88', '#f7dcae'][i], k)
      .lerp(new THREE.Color(['#0c1530', '#25335c', '#6a5d7c'][i]), v)
      .getStyle();

  for (let i = 0; i < 3; i++) {
    g.addColorStop(i / 2, mixc(i));
  }
  x.textAlign = 'left';
  x.fillStyle = g;
  x.fillRect(0, 0, W, H2);
  x.drawImage(state.renderer.domElement, 0, 0, W, H2);

  if (state.storyCaption.fog > 0.01) {
    x.fillStyle = `rgba(234,242,241,${state.storyCaption.fog})`;
    x.fillRect(0, 0, W, H2);
  }

  const u = Math.min(W, H2 * 1.6) / 1000;
  const dark = document.body.classList.contains('night');
  const f1 = `700 ${38 * u}px "Pixelify Sans","DM Sans",sans-serif`;
  const f2 = `600 ${18 * u}px "DM Sans",sans-serif`;

  x.font = f1;
  let bw = x.measureText(state.storyCaption.a[0]).width;

  x.font = f2;
  bw = Math.min(W * 0.96, Math.max(bw, x.measureText(state.storyCaption.a[1]).width) + 56 * u);
  x.fillStyle = dark ? '#1d2738' : '#f4eedf';
  x.fillRect((W - bw) / 2, H2 - 116 * u, bw, 96 * u);
  x.fillStyle = dark ? '#f1ecdd' : '#2c3a33';
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  x.font = f1;
  x.fillText(state.storyCaption.a[0], W / 2, H2 - 72 * u, W * 0.92);
  x.font = f2;
  x.fillText(state.storyCaption.a[1], W / 2, H2 - 40 * u, W * 0.92);
  x.textAlign = 'left';
}
