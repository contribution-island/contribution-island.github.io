import { saveFile, setNote } from './save-file.js';
import { byId } from '../lib/dom.js';
import { longDate } from '../lib/format.js';
import { lighting } from '../render/lighting.js';
import { uniforms } from '../render/uniforms.js';
import { state } from '../state.js';
import { fit, updateCamera, updateLayout } from '../view/camera.js';

export function paintPicture(c, W, H2, stats) {
  // sky, island, caption
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H2);
  const sky = {
    day: ['#7fb2cd', '#b9d8de', '#efe3c9'],
    dusk: ['#54698f', '#d69a88', '#f7dcae'],
    night: ['#0c1530', '#25335c', '#6a5d7c'],
  }[state.light];

  sky.forEach((s, i) => g.addColorStop(i / 2, s));
  x.fillStyle = g;
  x.fillRect(0, 0, W, H2);
  x.drawImage(state.renderer.domElement, 0, 0, W, H2);
  const u = Math.min(W, H2 * 1.6) / 1000;
  const d = state.days[state.day];

  x.fillStyle = state.light === 'day' ? '#1f2f33' : '#fff';
  x.textAlign = 'left';
  x.textBaseline = 'top';
  x.font = `700 ${38 * u}px "Pixelify Sans","DM Sans",sans-serif`;
  x.fillText('Contribution island', 32 * u, 28 * u);
  x.font = `600 ${17 * u}px "DM Sans",sans-serif`;
  x.fillText(byId('sub').textContent, 33 * u, 72 * u);
  x.textBaseline = 'alphabetic';
  if (state.light === 'dusk') {
    x.fillStyle = '#2b2a33';
  }
  x.font = `700 ${34 * u}px "Pixelify Sans","DM Sans",sans-serif`;
  x.fillText(
    stats ? d.sum.toLocaleString('en') + ' contributions' : longDate(d.date),
    32 * u,
    H2 - 50 * u,
  );
  x.font = `600 ${17 * u}px "DM Sans",sans-serif`;
  x.fillText(
    stats
      ? `${d.act} active days, ${d.best}-day best streak, peak day ${d.top}`
      : d.sum.toLocaleString('en') + ' contributions so far',
    33 * u,
    H2 - 26 * u,
  );
}

export async function exportPicture() {
  const [W, Hh] = byId('size').value.split('x').map(Number);
  const old = state.viewBox;
  const c = document.createElement('canvas');
  const pr = state.renderer.getPixelRatio();
  const was = state.light;
  const keep = {
    ...fit,
  };

  c.width = W;
  c.height = Hh;
  setNote('Drawing the picture…');
  await new Promise((r) => setTimeout(r, 30));
  const l = byId('plight').value;
  const vis = [state.dayMarker.visible, state.dayPin.visible];

  state.dayMarker.visible = state.dayPin.visible = false;
  state.light = l;
  uniforms.uNight.value = l === 'night' ? 1 : 0;
  uniforms.uDusk.value = l === 'dusk' ? 1 : 0;
  lighting();
  state.renderer.shadowMap.needsUpdate = true;
  const m = Math.min(W, Hh * 1.6);

  state.renderer.setPixelRatio(1);
  state.renderer.setSize(W, Hh, false);
  const wd = W / Hh > 1.6;

  state.viewBox = {
    w: W,
    h: wd ? Hh * 0.94 : Hh - m * 0.16,
    W,
    Hh,
    right: 0,
    bot: wd ? Hh * 0.02 : m * 0.07,
    t: wd ? Hh * 0.04 : m * 0.09,
  };
  state.streetCamera.aspect = W / Hh;
  state.streetCamera.updateProjectionMatrix();
  updateCamera(0);
  state.renderer.render(state.scene, state.activeCamera);
  paintPicture(c, W, Hh, true);
  state.light = was;
  uniforms.uNight.value = was === 'night' ? 1 : 0;
  uniforms.uDusk.value = was === 'dusk' ? 1 : 0;
  Object.assign(fit, keep);
  state.renderer.setPixelRatio(pr);
  [state.dayMarker.visible, state.dayPin.visible] = vis;
  state.viewBox = old;
  lighting();
  state.shadowsDirty = true;
  updateLayout();
  updateCamera(0);
  const b = await new Promise((r) => c.toBlob(r, 'image/png'));

  await saveFile(`contribution-island-${W}x${Hh}.png`, b);
}

/* ---------- the 27-second story ---------- */
