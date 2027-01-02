import { FIRST_YEAR } from '../route.js';

// Codes the API sends, then codes that only arise in the browser
const MESSAGES = {
  invalid_user: () => "That isn't a valid GitHub username.",
  invalid_year: () => `Choose a year from ${FIRST_YEAR} to now.`,
  user_not_found: ({ user }) => `There is no GitHub user called ${user}.`,
  year_before_account: ({ user, year, joinedYear }) =>
    joinedYear
      ? `${user} joined GitHub in ${joinedYear}. Choose that year or a later one.`
      : `${user} was not on GitHub yet in ${year}.`,
  rate_limited: () => 'Too many islands are growing right now. Try again in a few minutes.',
  github_unavailable: () => "GitHub isn't responding. Try again in a moment.",

  unreachable: () => "The island service can't be reached. Check your connection and try again.",
  bad_response: () => 'Something went wrong while loading this year. Try again in a moment.',
  not_configured: () => 'This site has no contributions service set up yet.',
  no_graphics: () => 'This browser has 3D graphics turned off, so the island cannot be drawn.',
  page_not_found: () => 'There is no page at this address. Enter a username to grow an island.',
};

const TEMPORARY = ['rate_limited', 'github_unavailable', 'unreachable', 'bad_response'];

export class LoadError extends Error {
  constructor(code, details = {}) {
    super(code);
    this.code = MESSAGES[code] ? code : 'bad_response';
    this.details = details;
  }
}

export const errorText = (code, details = {}) => (MESSAGES[code] ?? MESSAGES.bad_response)(details);

export const isTemporary = (code) => TEMPORARY.includes(code);
