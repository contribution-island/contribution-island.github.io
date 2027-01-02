export const PALETTE = {
  grass: ['#729b59', '#6c9554', '#7aa261'],
  forest: ['#365e43', '#3f6a49', '#4a7650'],
  ochre: '#9c8a4c',
  earth: '#b8a080',
  stone: '#858d95',
  dark: '#6b737b',
  water: '#67b4d1',
  terra: '#b85b45',
  blue: '#547a9d',
  ivory: '#d4c5a4',
  pale: '#e4dac2',
  gold: '#d9b34c',
  accent: '#48c9b0',
  wood: '#7a5b3f',
  lit: '#ffd98a',
  snow: '#eef1ee',
};

// A day's building. Height is the day's count; the era sets the family; the date seeds every other choice.
export const WALLS = [
  ['#7a5b3f', '#8a6a48', '#6d5440'],
  ['#8a6a48', '#a08258', '#7a5b3f'],
  ['#cdbd9a', '#c2ae86', '#b0a58c'],
  ['#d3c5a4', '#c2ac84', '#b58f6e', '#c4baa4'],
  ['#9f6049', '#8b5443', '#ae7558', '#b0a083'],
  ['#d3ccba', '#b9b6ab', '#94a8b0', '#c49c7a'],
  ['#d2d6d0', '#aebfc4', '#c6bfab', '#86a0ac'],
];

export const ROOFS = ['#b0584299', '#9b4c3b', '#8a5a48', '#547a9d'].map((c) => c.slice(0, 7));

export const LAMP_STYLES = [
  ['#6b4f35', '#ffb45e'],
  ['#6b4f35', '#ffb45e'],
  ['#4c4a46', '#ffbf6b'],
  ['#4c4a46', '#ffc877'],
  ['#3e4244', '#ffd08a'],
  ['#5d6466', '#ffe0ad'],
  ['#dfe5e3', '#d8f3ea'],
];
