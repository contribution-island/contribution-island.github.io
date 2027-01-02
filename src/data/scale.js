import { state } from '../state.js';

// One visual language everywhere: [smallest count, range, what it builds]
export const BINS = [
  [0, '0', 'open land'],
  [1, '1–3', 'trees'],
  [4, '4–9', 'house'],
  [10, '10–19', 'large building'],
  [20, '20+', 'tower'],
];

// very heavy or very quiet years move every threshold together, so they still show contrast
export const binOf = (n) => {
  const k = n / state.thresholdScale;

  return !n ? 0 : k < 4 ? 1 : k < 10 ? 2 : k < 20 ? 3 : 4;
};

export const binRange = (i) => {
  const a = [1, 4, 10, 20].map((v, j) => (j ? v * state.thresholdScale : 1));

  return i === 0
    ? '0'
    : i === 4
      ? a[3] + '+'
      : a[i - 1] === a[i] - 1
        ? '' + a[i - 1]
        : a[i - 1] + '–' + (a[i] - 1);
};

export const STAGES = [
  [0, 'Wilderness'],
  [50, 'Small settlement'],
  [150, 'Medieval village'],
  [300, 'Developed town'],
  [600, 'Industrial city'],
  [1000, 'Modern city'],
  [2000, 'Futuristic civilisation'],
];

export const stageAt = (n) => {
  let k = 0;

  STAGES.forEach((stage, stageIndex) => {
    if (n >= stage[0]) {
      k = stageIndex;
    }
  });
  return k;
};
