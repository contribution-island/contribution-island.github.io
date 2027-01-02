import { errorText, isTemporary } from '../data/load-errors.js';
import { byId } from '../lib/dom.js';
import { FIRST_YEAR, cleanUser, defaultYear, islandPath, isUser } from '../route.js';

const setMode = (mode) => {
  document.body.classList.add('start');
  document.body.classList.toggle('dusk', mode === 'form'); // an island opens in daylight
  byId('start').dataset.mode = mode;
};

const setError = (text, field) => {
  byId('start-error').textContent = text;
  byId('user').setAttribute('aria-invalid', field === 'user');
  byId('year').setAttribute('aria-invalid', field === 'year');
};

export function showForm({ user = '', year } = {}) {
  const now = new Date().getFullYear();
  const years = Array.from({ length: now - FIRST_YEAR + 1 }, (_, i) => now - i);

  byId('year').replaceChildren(...years.map((y) => new Option(y, y)));
  byId('year').value = years.includes(+year) ? +year : defaultYear();
  byId('user').value = user;
  setError('');
  setMode('form');

  byId('start-form').onsubmit = (e) => {
    e.preventDefault();
    const name = cleanUser(byId('user').value);

    if (!isUser(name)) {
      setError(name ? errorText('invalid_user') : 'Enter a GitHub username.', 'user');
      byId('user').focus();
      return;
    }
    location.assign(islandPath(name, byId('year').value));
  };
}

export function showLoading({ user, year }) {
  byId('loading-title').textContent = `Growing ${user}’s island`;
  byId('loading-text').textContent = `Reading ${year} from GitHub…`;
  setMode('loading');
}

export function showError(code, details = {}) {
  showForm(details);
  setError(
    errorText(code, details),
    /year/.test(code) ? 'year' : /user/.test(code) ? 'user' : undefined,
  );
  byId('start-go').textContent = isTemporary(code) ? 'Try again' : 'Grow island';
}

export function hideStart() {
  document.body.classList.remove('start');
  byId('start').remove();
}
