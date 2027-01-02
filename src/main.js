import './styles.css';
import { fetchYear } from './data/fetch-year.js';
import { LoadError } from './data/load-errors.js';
import { islandPath, parseRoute } from './route.js';
import { showError, showForm, showLoading } from './ui/start-screen.js';

// While developing, requests go to dev/fake-api.js unless VITE_API_URL is set
const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '' : undefined);

async function start() {
  const route = parseRoute(location.pathname);

  if (route.error) {
    showError(route.error, route);
    return;
  }
  if (route.page === 'start') {
    showForm();
    return;
  }

  showLoading(route);

  try {
    const [year, { showIsland }] = await Promise.all([
      fetchYear(route.user, route.year, API),
      import('./island.js'),
    ]);

    await showIsland(year.days, year.user);
    history.replaceState(null, '', islandPath(year.user, route.year)); // GitHub's own capitals
    document.title = `${year.user}, ${route.year} | Contribution island`;
  } catch (error) {
    if (!(error instanceof LoadError)) {
      console.error(error);
    }
    showError(error.code ?? 'bad_response', { ...route, ...error.details });
  }
}

start();
