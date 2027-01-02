export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const parseDate = (d) => {
  const [y, m, k] = d.split('-').map(Number);

  return new Date(y, m - 1, k);
};

export const longDate = (d, w) => {
  const t = parseDate(d);

  return (w ? WEEKDAYS[t.getDay()] + ', ' : '') + t.getDate() + ' ' + MONTHS[t.getMonth()];
};

export const shortDate = (d) => longDate(d).replace(/ (...).*/, ' $1');

export const contributionsText = (n) =>
  n === 0
    ? 'No contributions'
    : n.toLocaleString('en') + (n === 1 ? ' contribution' : ' contributions');
