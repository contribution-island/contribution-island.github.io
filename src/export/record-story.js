import { saveFile, setNote } from './save-file.js';
import { startStory } from './story.js';
import { byId } from '../lib/dom.js';
import { state } from '../state.js';

export function recordStory() {
  const ok = typeof MediaRecorder !== 'undefined' && HTMLCanvasElement.prototype.captureStream;
  const mime =
    ok &&
    ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((m) =>
      MediaRecorder.isTypeSupported(m),
    );

  if (!mime) {
    setNote('This browser cannot record video. Try Chrome or Edge on a computer.');
    return;
  }

  const k = 1920 / Math.max(innerWidth, innerHeight);
  const c = document.createElement('canvas');

  c.width = Math.round((innerWidth * k) / 2) * 2;
  c.height = Math.round((innerHeight * k) / 2) * 2;
  const rec = new MediaRecorder(c.captureStream(30), {
    mimeType: mime,
    videoBitsPerSecond: 12e6,
  });
  const parts = [];
  const yr = state.days[0].date.slice(0, 4);

  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);

  rec.onstop = () => {
    const keep = state.recorder?.keep;

    state.recorder = null;

    if (!keep) {
      setNote('Recording cancelled.');
      return;
    }

    const b = new Blob(parts, {
      type: mime,
    });
    const btn = byId('rec');

    setNote('Your video is ready.');
    btn.textContent = 'Save the video';

    btn.onclick = () => {
      saveFile(`contribution-island-${yr}.` + (mime.includes('mp4') ? 'mp4' : 'webm'), b);
      btn.textContent = 'Record the story as video';
      btn.onclick = recordStory;
    };
  };

  state.recorder = {
    rec,
    c,
    keep: false,
  };
  startStory(true);
  rec.start(500);
}

/* ---------- controls ---------- */
