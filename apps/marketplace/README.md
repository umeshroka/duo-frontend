# apps/marketplace

The new Duo marketplace, built with Next.js (a React framework that renders
pages on the server, so search engines and link previews see real content).
It will replace the current Vite single-page app at the repo root. So far
it has the frame around every page (menu bar and footer), a "Page Not Found"
page, the artworks, artists and editorials lists, one page per artwork, artist
and editorial, the masterclasses, services and about pages, and a placeholder
home page; the live site is unchanged.

## Run it

From the repo root (one install covers the whole repo):

```
npm install
npm run dev:marketplace     # http://localhost:3001
npm run lint:marketplace    # must show no warnings
npm run build:marketplace   # production build
npm run test:marketplace    # tests (Vitest, in test/)
```

Pages with data read it from the Python API (`services/api` in duo-backend), so
start that too, and tell the marketplace where it is: copy
`apps/marketplace/.env.example` to `apps/marketplace/.env.local`. `API_URL` is
the API's address, and must also be set wherever the site is hosted. Without it
those pages say they failed to load. The build and the tests do not need it.

It runs on port 3001 so it does not clash with the backend (3000) or the
current app (Vite, 5173).

## Where things are

- `app/`: one folder per page address; `layout.jsx` is the frame around them all.
- `components/`: parts used by more than one page, such as the menu bar.
- `lib/api.js`: the one place that reads from the Python API.
- `lib/artist.js`: how an artist's years and short bio are written.
- `lib/date.js`: how dates are written (31/12/2026, Singapore time).
- `test/`: the tests; `fakeApi.js` is a pretend API for them.
- Styling is Tailwind, the same version as the current site, plus the shared
  colours and fonts in `packages/ui`.
