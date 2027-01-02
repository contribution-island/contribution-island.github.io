import { hash } from '../lib/math.js';
import { state } from '../state.js';

// Streets follow the age of the town they serve
export function roadColor(x, z, q) {
  const s = state.townStages[q];
  const e = hash(x, z, 55);

  return s < 2
    ? e < 0.5
      ? '#b89f79'
      : '#ad946e'
    : s < 4
      ? e < 0.5
        ? '#a59c8c'
        : '#958d7f'
      : s === 4
        ? e < 0.5
          ? '#8a8175'
          : '#81796e'
        : s === 5
          ? '#666d70'
          : '#838f94';
}
