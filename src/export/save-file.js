import { byId } from '../lib/dom.js';

export const setNote = (t) => (byId('note').textContent = t);

export function saveFile(name, data) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(data);

  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  setNote('Saved to your downloads.');
}
