# Contribution island

A year of GitHub contributions as a floating voxel island, built with Three.js and Vite.

Needs Node 20.19+ or 22.12+.

```
npm install
npm run dev       # development server with live reload
npm run build     # production build in dist/, with source maps
npm run preview   # serve the production build
npm test          # data tests
npm run lint
npm run format
npm run island-svg # redraw the start screen's island, public/island.svg
```

`/` asks for a username and a year. `/{username}/{year}` shows that island.

## Contributions API

The data comes from a separate service, because GitHub's API needs a token that must not reach the browser. `VITE_API_URL` is its origin, for example `https://api.example.com`. It is read at build time and is not secret.

`npm run dev` uses the made-up answers in `dev/fake-api.js` unless `VITE_API_URL` is set. Any username works. These names show special cases: `missing`, `newcomer`, `limited`, `down`, `broken`, `slow`, `empty` and `days-31` (any number). Test years are under Share and data, in development only.

`GET /api/contributions?user=NAME&year=2026` answers with every day of the year, up to today for the current one:

```json
{ "user": "Name", "year": 2026, "days": [{ "date": "2026-01-01", "count": 3 }] }
```

Errors look like `{ "error": { "code": "user_not_found", "message": "…" } }`. The site picks its own wording from the code:

| Status | Code                                                                     |
| ------ | ------------------------------------------------------------------------ |
| 400    | `invalid_user`, `invalid_year`                                           |
| 404    | `user_not_found`, `year_before_account` (with `joinedYear` in the error) |
| 429    | `rate_limited`                                                           |
| 502    | `github_unavailable`                                                     |

The service must allow cross-origin requests from `https://contribution-island.github.io`, on errors too.

## Publishing

Pushing to `main` runs `.github/workflows/pages.yml`. Before the first run, set Pages > Source to "GitHub Actions" and add a repository variable `VITE_API_URL`.

GitHub Pages has no file for `/{username}/{year}`, so the build copies the app to `404.html`. Those pages work, but are sent with status 404.

See `CLAUDE.md` for the structure, conventions and known gaps.
