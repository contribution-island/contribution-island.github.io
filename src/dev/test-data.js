import html from './test-data.html?raw';
import { readDays } from '../data/read-days.js';
import { sampleYear } from '../data/sample-year.js';
import { byId } from '../lib/dom.js';
import { defaultYear } from '../route.js';
import { loadYear } from '../ui/load-year.js';

const copyDays = (days) => days.map(({ date, n }) => ({ date, n }));

// Test years and pasted data under "Share and data". island.js imports this only while developing,
// so none of it reaches the production build.
export function addTestData(pageDays, pageName) {
  let ownYear = null;

  byId('perf').insertAdjacentHTML('beforebegin', html);
  document.body.append(byId('dlg')); // outside the panel, which scrolls and can be closed

  const setOwnYear = (days) => {
    ownYear = days;
    byId('src').querySelector('[value=own]').hidden = false;
  };

  try {
    const saved = JSON.parse(localStorage.getItem('island-own'));

    if (Array.isArray(saved) && saved.length) {
      setOwnYear(readDays(saved.map((d) => ({ date: d.date, count: d.n }))));
    }
  } catch {}

  byId('src').onchange = (e) => {
    const kind = e.target.value;

    if (kind === 'page') {
      loadYear(copyDays(pageDays), pageName);
    } else if (kind === 'own') {
      loadYear(copyDays(ownYear), 'pasted data');
    } else {
      loadYear(sampleYear(kind), 'made-up test data');
    }
  };

  const y = defaultYear();

  byId('q').textContent = `gh api graphql -f query='query {
  viewer { contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") {
    contributionCalendar { weeks { contributionDays { date contributionCount } } }
  } } }'`;

  byId('own').onclick = () => {
    byId('err').textContent = '';
    byId('dlg').showModal();
  };

  byId('close').onclick = () => byId('dlg').close();
  byId('copy').onclick = () =>
    navigator.clipboard.writeText(byId('q').textContent).then(
      () => (byId('copy').textContent = 'Copied'),
      () => {
        getSelection().selectAllChildren(byId('q'));
        byId('copy').textContent = 'Selected, press copy';
      },
    );

  byId('grow').onclick = () => {
    let raw;

    try {
      raw = JSON.parse(byId('json').value);
    } catch {
      byId('err').textContent =
        'That is not complete JSON. Copy everything from the first { to the last }.';
      return;
    }

    try {
      setOwnYear(readDays(raw));

      try {
        localStorage.setItem('island-own', JSON.stringify(ownYear));
      } catch {}

      loadYear(copyDays(ownYear), 'pasted data');
      byId('src').value = 'own';
      byId('dlg').close();
    } catch (e) {
      byId('err').textContent = e.message;
    }
  };
}
